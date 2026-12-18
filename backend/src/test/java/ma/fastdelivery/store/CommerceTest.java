package ma.fastdelivery.store;

import java.math.BigDecimal;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@Transactional
class CommerceTest {
    @Autowired Shop shop;
    @Autowired JdbcTemplate db;
    @Autowired org.springframework.transaction.support.TransactionTemplate transaction;

    @Test
    @Transactional(propagation=org.springframework.transaction.annotation.Propagation.NOT_SUPPORTED)
    void twoBuyersRaceForOneUnit() throws Exception {
        var sku=java.util.concurrent.ThreadLocalRandom.current().nextInt(100000,1000000000);
        var tokens=transaction.execute(status->{
            db.update("insert into shop.products(id,name,category,price,grams,stock) values (?,'Test','MAISON',100,100,1)",sku);
            return List.of(session(false),session(false));
        });
        var start=new java.util.concurrent.CyclicBarrier(2);
        try (var pool=java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
            var purchases=tokens.stream().map(token->pool.submit(()->{
                var basket=new Shop.Basket(Map.of(sku,1),"STANDARD","Rabat",0);
                var quote=shop.quote(token,basket);
                start.await(10,java.util.concurrent.TimeUnit.SECONDS);
                try {
                    shop.checkout(token,new Shop.Purchase(UUID.randomUUID(),basket,
                        new Shop.Shipping("Demo","Rabat","0600000000"),"CARTE",quote.total()));
                    return "OK";
                } catch (IllegalArgumentException failure) { return failure.getMessage(); }
            })).toList();
            assertThat(List.of(purchases.getFirst().get(),purchases.getLast().get())).containsExactlyInAnyOrder("OK","STOCK");
            assertThat(db.queryForObject("select reserved from shop.products where id=?",Integer.class,sku)).isOne();
        } finally {
            transaction.executeWithoutResult(status->{
                for (String token:tokens) {
                    long owner=db.queryForObject("select owner from shop.sessions where token=?",Long.class,Accounts.digest(token));
                    db.update("delete from shop.events where actor=?",owner);
                    db.update("delete from shop.lines where parent in (select id from shop.orders where owner=?)",owner);
                    db.update("delete from shop.orders where owner=?",owner);
                    db.update("delete from shop.sessions where owner=?",owner);
                    db.update("delete from shop.accounts where id=?",owner);
                }
                db.update("delete from shop.products where id=?",sku);
            });
        }
    }

    String session(boolean staff) {
        var token=UUID.randomUUID().toString();
        var id=db.queryForObject("insert into shop.accounts(email,name,hash,staff) values (?,'Test','disabled',?) returning id",
                Long.class,token+"@example.test",staff);
        db.update("insert into shop.sessions(token,owner) values (?,?)",Accounts.digest(token),id);
        return token;
    }

    @Test void pricingAndLimits() {
        var goods=List.of(new Pricing.Line(1,"Item","MAISON",new BigDecimal("3600.00"),20000,1));
        var gold=Pricing.calculate(goods,7,false,0,0,"STANDARD","Rabat");
        assertThat(gold.promo()).isEqualTo("P2");
        assertThat(gold.total().subtract(gold.vat())).isEqualByComparingTo("2511");
        var vip=Pricing.calculate(goods,10,true,100,100,"EXPRESS","Salé");
        assertThat(vip.total()).isEqualByComparingTo("2900");
        assertThat(vip.earned()).isEqualTo(28);
        assertThatThrownBy(()->Pricing.calculate(goods,0,false,0,0,"EXPRESS","Fès")).hasMessage("EXPRESS");
        assertThatThrownBy(()->Pricing.calculate(goods,0,false,0,100,"STANDARD","Fès")).hasMessage("POINTS");
        assertThat(Pricing.tier(new BigDecimal("4999.99"))).isZero();
        assertThat(Pricing.tier(new BigDecimal("5000"))).isEqualTo(3);
        assertThat(Pricing.tier(new BigDecimal("15000"))).isEqualTo(7);
        assertThat(Pricing.tier(new BigDecimal("30000"))).isEqualTo(10);
    }

    @Test void checkoutReplayDispatchAndReturn() throws Exception {
        var buyer=session(false);
        var other=session(false);
        var staff=session(true);
        db.update("update shop.products set stock=reserved+1 where id=1");
        var basket=new Shop.Basket(Map.of(1,1),"STANDARD","Rabat",0);
        var quote=shop.quote(buyer,basket);
        var id=UUID.randomUUID();
        var input=new Shop.Purchase(id,basket,new Shop.Shipping("Demo","Rabat","0600000000"),"PAYPAL",quote.total());
        shop.checkout(buyer,input);
        shop.checkout(buyer,input);
        assertThat(db.queryForObject("select count(*) from shop.orders where id=?",Integer.class,id)).isOne();
        assertThatThrownBy(()->shop.quote(other,basket)).hasMessage("STOCK");
        assertThatThrownBy(()->shop.action(other,new Shop.Action(id,"ANNULEE",null,null))).isInstanceOf(ResponseStatusException.class);
        assertThatThrownBy(()->shop.action(buyer,new Shop.Action(id,"PREPAREE",null,null))).isInstanceOf(ResponseStatusException.class);
        for (String step:List.of("PREPAREE","EXPEDIEE","LIVREE")) shop.action(staff,new Shop.Action(id,step,null,null));
        assertThatThrownBy(()->shop.action(buyer,new Shop.Action(id,"ANNULEE",null,null))).isInstanceOf(ResponseStatusException.class);
        shop.action(buyer,new Shop.Action(id,"RETOUR","Size",null));
        var ticket=db.queryForObject("select id from shop.cases where parent=?",Long.class,id);
        shop.action(staff,new Shop.Action(id,"RETOURNEE",null,ticket));
        assertThat(db.queryForObject("select stock-reserved from shop.products where id=1",Integer.class)).isOne();
        assertThat(db.queryForObject("select points from shop.accounts where id=(select owner from shop.orders where id=?)",Integer.class,id)).isZero();
        shop.action(buyer,new Shop.Action(id,"PAIEMENT","Refund",null));
        var issue=db.queryForObject("select id from shop.cases where parent=? and kind='PAIEMENT'",Long.class,id);
        for (String step:List.of("EN_COURS","RESOLUE","FERMEE")) shop.action(staff,new Shop.Action(id,step,"Done",issue));
        assertThat(db.queryForObject("select state from shop.cases where id=?",String.class,issue)).isEqualTo("FERMEE");
    }
}
