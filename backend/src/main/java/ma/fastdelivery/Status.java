package ma.fastdelivery;

import java.util.UUID;
import org.springframework.dao.DataAccessException;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
class Status {
    private final JdbcTemplate database;

    Status(JdbcTemplate database) {
        this.database = database;
    }

    record Readiness(String status) {}

    @GetMapping("/api/v1/status")
    ResponseEntity<?> check() {
        var headers = new HttpHeaders();
        headers.setCacheControl(CacheControl.noStore());
        headers.set("X-Correlation-ID", UUID.randomUUID().toString());
        try {
            if (Boolean.TRUE.equals(database.queryForObject(
                    "select exists(select 1 from platform_installation where singleton)", Boolean.class))) {
                return new ResponseEntity<>(new Readiness("UP"), headers, HttpStatus.OK);
            }
        } catch (DataAccessException unavailable) {
            // Keep connection details private. Actuator independently checks the datasource.
        }
        var status = HttpStatus.SERVICE_UNAVAILABLE;
        return new ResponseEntity<>(ProblemDetail.forStatusAndDetail(status,
            "Service temporarily unavailable"), headers, status);
    }
}
