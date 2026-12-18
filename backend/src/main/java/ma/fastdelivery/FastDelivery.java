package ma.fastdelivery;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class FastDelivery {
    public static void main(String[] args) {
        SpringApplication.run(FastDelivery.class, args);
    }

    @Bean
    SecurityFilterChain access(HttpSecurity http) throws Exception {
        // The shop API accepts only explicit session headers. The browser adapter checks origin.
        return http.csrf(csrf -> csrf.ignoringRequestMatchers("/api/v1/store/**"))
            .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/v1/store/**").permitAll()
            .requestMatchers(HttpMethod.GET, "/api/v1/status", "/actuator/health",
                "/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs", "/v3/api-docs/**").permitAll()
            .anyRequest().denyAll()).build();
    }
}
