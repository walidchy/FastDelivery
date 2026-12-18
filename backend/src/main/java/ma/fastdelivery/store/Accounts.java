package ma.fastdelivery.store;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/store")
class Accounts {
    private final JdbcTemplate db;
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder(11);
    Accounts(JdbcTemplate db) { this.db=db; }

    @Bean ApplicationRunner provisionOperator(@Value("${FD_OPERATOR_PASSWORD:}") String secret) {
        return args -> {
            if (secret.length()>=16) db.update("""
                insert into shop.accounts(email,name,hash,staff) values ('staff@fastdelivery.test','FastDelivery',?,true)
                on conflict(email) do update set hash=excluded.hash where shop.accounts.staff
                """, passwords.encode(secret));
        };
    }

    record Login(@Email @NotBlank @Size(max=160) String email, @NotBlank @Size(min=8,max=72) String password,
                 @Size(max=80) String name) {}
    static String digest(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (java.security.NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }

    @PostMapping({"/login","/register"})
    @Transactional
    ResponseEntity<?> enter(@Valid @RequestBody Login input, jakarta.servlet.http.HttpServletRequest request) {
        var email=input.email.strip().toLowerCase(Locale.ROOT);
        if (input.password.getBytes(StandardCharsets.UTF_8).length>72) throw new IllegalArgumentException("INVALID");
        db.queryForList("select pg_advisory_xact_lock(hashtext(?))",email);
        db.update("delete from shop.failures where at_time<=now()-interval '10 minutes'");
        if (db.queryForObject("select count(*) from shop.failures where email=?",Integer.class,email)>=5)
            return ResponseEntity.status(429).body(Map.of("error","LOCKED"));
        if (request.getRequestURI().endsWith("/register")) {
            if (email.equals("staff@fastdelivery.test") || input.name==null || input.name.isBlank())
                throw new IllegalArgumentException("INVALID");
            if (db.update("insert into shop.accounts(email,name,hash) values (?,?,?) on conflict do nothing",
                    email,input.name.strip(),passwords.encode(input.password))==0)
                return ResponseEntity.status(409).body(Map.of("error","EXISTS"));
        }
        var users=db.queryForList("select id,hash from shop.accounts where email=?",email);
        if (users.isEmpty() || !passwords.matches(input.password,(String)users.getFirst().get("hash"))) {
            db.update("insert into shop.failures(email) values (?)",email);
            return ResponseEntity.status(401).body(Map.of("error","LOGIN"));
        }
        db.update("delete from shop.failures where email=?",email);
        var token=UUID.randomUUID().toString()+UUID.randomUUID();
        db.update("delete from shop.sessions where expires<=now()");
        db.update("insert into shop.sessions(token,owner) values (?,?)",digest(token),users.getFirst().get("id"));
        return ResponseEntity.ok(Map.of("token",token));
    }

    @PostMapping("/logout")
    void logout(@RequestHeader(value="X-Session",defaultValue="") String token) {
        db.update("delete from shop.sessions where token=?",digest(token));
    }

    record User(long id,String name,String email,boolean staff,int points,String address,String city,String phone) {}
    User current(String token) {
        return db.query("""
            select a.* from shop.accounts a join shop.sessions s on s.owner=a.id
            where s.token=? and s.expires>now() for update of a
            """,(r,n)->new User(r.getLong("id"),r.getString("name"),r.getString("email"),r.getBoolean("staff"),
            r.getInt("points"),r.getString("address"),r.getString("city"),r.getString("phone")),digest(token))
            .stream().findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
}
