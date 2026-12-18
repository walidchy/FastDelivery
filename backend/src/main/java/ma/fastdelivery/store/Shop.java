package ma.fastdelivery.store;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/store")
@Transactional
class Shop {
    private final JdbcTemplate db;
    private final Accounts accounts;
    private final ObjectMapper json;
    Shop(JdbcTemplate db, Accounts accounts, ObjectMapper json) {
        this.db=db; this.accounts=accounts; this.json=json;
    }

    @GetMapping("/products")
    List<Map<String,Object>> products() {
        return db.queryForList("select id,name,category,grams,price,stock-reserved as available from shop.products order by id");
    }

    private int rate(long owner) {
        return Pricing.tier(db.queryForObject("""
            select coalesce(sum(total-(snapshot->'quote'->>'shipping')::int),0) from shop.orders
            where owner=? and state not in ('ANNULEE','RETOURNEE')
            and created_at>=date_trunc('month',now())-interval '12 months' and created_at<date_trunc('month',now())
            """,BigDecimal.class,owner));
    }

    @GetMapping("/account")
    Map<String,Object> account(@RequestHeader("X-Session") String token) {
        var user=accounts.current(token);
        var orders=db.queryForList("""
            select o.id,o.state,o.snapshot::text as details,o.created_at,o.delivered,
            (select json_agg(e order by e.id)::text from
              (select id,event,at_time from shop.events where parent=o.id) e) as history,
            coalesce((select json_agg(c order by c.id)::text from shop.cases c where c.parent=o.id),'[]') as tickets
            from shop.orders o where o.owner=? or ? order by o.created_at desc
            """,user.id(),user.staff());
        return Map.of("user",user,"rate",rate(user.id()),"orders",orders);
    }

    record Shipping(@NotBlank @Size(max=160) String address,@NotBlank @Size(max=60) String city,
                    @NotBlank @Pattern(regexp="[+0-9 ]{9,18}") String phone) {}
    @PostMapping("/profile")
    void profile(@RequestHeader("X-Session") String token,@Valid @RequestBody Shipping shipping) {
        save(accounts.current(token),shipping);
    }
    private void save(Accounts.User user, Shipping shipping) {
        db.update("update shop.accounts set address=?,city=?,phone=? where id=?",
            shipping.address,shipping.city,shipping.phone,user.id());
    }

    record Basket(@NotEmpty @Size(max=50) Map<@Positive Integer,@NotNull @Min(1) @Max(20) Integer> items,
                  @NotBlank String mode,@NotNull @Size(max=60) String city,int points) {}
    private Pricing.Quote price(Accounts.User user,Basket basket) {
        var lines=new ArrayList<Pricing.Line>();
        new TreeMap<>(basket.items).forEach((sku,qty)-> {
            var available=db.query("""
                select * from shop.products where id=? and stock-reserved>=? for update
                """,(r,n)->new Pricing.Line(sku,r.getString("name"),r.getString("category"),r.getBigDecimal("price"),
                r.getInt("grams"),qty),sku,qty);
            if (available.isEmpty()) throw new IllegalArgumentException("STOCK");
            lines.add(available.getFirst());
        });
        boolean first=db.queryForObject("select not exists(select 1 from shop.orders where owner=?)",Boolean.class,user.id());
        return Pricing.calculate(lines,rate(user.id()),first,user.points(),basket.points,basket.mode,basket.city);
    }
    @PostMapping("/quote")
    Pricing.Quote quote(@RequestHeader("X-Session") String token,@Valid @RequestBody Basket basket) {
        return price(accounts.current(token),basket);
    }

    record Purchase(@NotNull UUID id,@NotNull @Valid Basket basket,@NotNull @Valid Shipping shipping,
                    @NotNull @Pattern(regexp="CARTE|PAYPAL") String method,@NotNull BigDecimal total) {}
    record Receipt(String name,String email,Shipping shipping,String mode,String method,Pricing.Quote quote) {}

    @PostMapping("/checkout")
    Map<String,Object> checkout(@RequestHeader("X-Session") String token,@Valid @RequestBody Purchase request)
            throws JsonProcessingException {
        var user=accounts.current(token);
        if (db.queryForObject("select exists(select 1 from shop.orders where id=? and owner=?)",
                Boolean.class,request.id,user.id())) return Map.of("id",request.id);
        if (!request.shipping.city.equals(request.basket.city)) throw new IllegalArgumentException("INVALID");
        var quote=price(user,request.basket);
        if (quote.total().compareTo(request.total)!=0) throw new IllegalArgumentException("STALE");
        var snapshot=json.writeValueAsString(new Receipt(user.name(),user.email(),request.shipping,
            request.basket.mode,request.method,quote));
        db.update("""
            insert into shop.orders(id,owner,state,total,earned,redeemed,snapshot) values (?,?,'PAYEE',?,?,?,?::jsonb)
            """,request.id,user.id(),quote.total(),quote.earned(),quote.redeemed(),snapshot);
        for (var line:quote.items()) {
            db.update("insert into shop.lines values (?,?,?)",request.id,line.id(),line.qty());
            db.update("update shop.products set reserved=reserved+? where id=?",line.qty(),line.id());
        }
        db.update("update shop.accounts set points=points+? where id=?",quote.earned()-quote.redeemed(),user.id());
        save(user,request.shipping);
        event(user.id(),request.id,"CONFIRMEE");
        event(user.id(),request.id,"PAYEE");
        return Map.of("id",request.id);
    }

    private void event(long actor,UUID order,String action) {
        db.update("insert into shop.events(actor,parent,event) values (?,?,?)",actor,order,action);
    }
    static void require(boolean allowed) {
        if (!allowed) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    }

    record Action(@NotNull UUID id,@NotBlank String action,@Size(max=500) String message,Long ticket) {}
    @PostMapping("/action")
    void action(@RequestHeader("X-Session") String token,@Valid @RequestBody Action input) {
        var user=accounts.current(token);
        var rows=db.queryForList("""
            select *,delivered>=now()-interval '14 days' as eligible from shop.orders
            where id=? and (owner=? or ?) for update
            """,input.id,user.id(),user.staff());
        require(!rows.isEmpty());
        var order=rows.getFirst();
        var state=(String)order.get("state");
        var next=input.action;
        var complaints=Set.of("RETARD","PRODUIT_ENDOMMAGE","MAUVAIS_PRODUIT","LIVRAISON_ECHOUEE","PAIEMENT");
        if (complaints.contains(next) || next.equals("RETOUR")) {
            require(order.get("owner").equals(user.id()));
            if (input.message==null || input.message.isBlank()) throw new IllegalArgumentException("INVALID");
            if (next.equals("RETOUR") && (!state.equals("LIVREE") || !Boolean.TRUE.equals(order.get("eligible")) ||
                db.queryForObject("""
                    select exists(select 1 from shop.lines l join shop.products p on p.id=l.sku
                    where l.parent=? and p.category='ALIM')
                    """,Boolean.class,input.id))) throw new IllegalArgumentException("RETURN");
            db.update("insert into shop.cases(parent,kind,body) values (?,?,?)",input.id,next,input.message);
            event(user.id(),input.id,next);
            return;
        }
        if (next.equals("ANNULEE")) {
            require(Set.of("PAYEE","PREPAREE").contains(state));
        } else {
            require(user.staff());
            if (input.ticket!=null) {
                var cases=db.queryForList("select * from shop.cases where parent=? and id=? for update",input.id,input.ticket);
                require(!cases.isEmpty());
                var ticket=cases.getFirst();
                var current=ticket.get("state");
                if (ticket.get("kind").equals("RETOUR"))
                    require(current.equals("OUVERTE") && state.equals("LIVREE") && Set.of("RETOURNEE","REJETEE").contains(next));
                else require(next.equals(Map.of("OUVERTE","EN_COURS","EN_COURS","RESOLUE","RESOLUE","FERMEE").get(current)));
                if (Set.of("REJETEE","RESOLUE").contains(next) && (input.message==null || input.message.isBlank()))
                    throw new IllegalArgumentException("INVALID");
                db.update("update shop.cases set state=?,reply=coalesce(nullif(?,''),reply) where id=?",next,input.message,input.ticket);
                if (!next.equals("RETOURNEE")) { event(user.id(),input.id,next); return; }
            } else require(next.equals(Map.of("PAYEE","PREPAREE","PREPAREE","EXPEDIEE","EXPEDIEE","LIVREE").get(state)));
        }
        if (Set.of("EXPEDIEE","ANNULEE","RETOURNEE").contains(next)) {
            boolean returned=next.equals("RETOURNEE");
            for (var line:db.queryForList("select sku,qty from shop.lines where parent=? order by sku",input.id)) {
                int qty=(int)line.get("qty");
                db.update("update shop.products set reserved=reserved-?,stock=stock+? where id=?",
                    returned?0:qty,returned?qty:next.equals("EXPEDIEE")?-qty:0,line.get("sku"));
            }
            if (!next.equals("EXPEDIEE")) {
                db.update("update shop.accounts set points=greatest(0,points-?)+? where id=?",
                    order.get("earned"),order.get("redeemed"),order.get("owner"));
                event(user.id(),input.id,"REMBOURSEE");
            }
        }
        db.update("update shop.orders set state=?,delivered=case when ?='LIVREE' then now() else delivered end where id=?",next,next,input.id);
        event(user.id(),input.id,next);
    }

    record Edit(@Positive int id,@Min(0) @Max(100000) int available,
                @NotNull @DecimalMin("1") @DecimalMax("100000") @Digits(integer=6,fraction=2) BigDecimal price,
                @Min(0) int previous,@NotNull BigDecimal oldPrice) {}
    @PostMapping("/inventory")
    void inventory(@RequestHeader("X-Session") String token,@Valid @RequestBody Edit edit) {
        var user=accounts.current(token);
        require(user.staff());
        if (db.update("update shop.products set price=?,stock=reserved+? where id=? and stock-reserved=? and price=?",
                edit.price,edit.available,edit.id,edit.previous,edit.oldPrice)!=1) throw new IllegalArgumentException("STALE");
        event(user.id(),null,"SKU "+edit.id+" "+edit.previous+"->"+edit.available+" MAD "+edit.oldPrice+"->"+edit.price);
    }
}
