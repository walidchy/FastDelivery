package ma.fastdelivery;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class PlatformTest {
    @Autowired MockMvc web;

    @Test void migratedDatabaseAndPublicContract() throws Exception {
        web.perform(get("/api/v1/status")).andExpect(status().isOk())
            .andExpect(header().exists("X-Correlation-ID")).andExpect(jsonPath("$.status").value("UP"));
        web.perform(get("/actuator/health")).andExpect(status().isOk())
            .andExpect(jsonPath("$.components").doesNotExist());
        web.perform(get("/v3/api-docs")).andExpect(status().isOk())
            .andExpect(jsonPath("$.paths['/api/v1/status']").exists());
        web.perform(get("/actuator/env")).andExpect(status().isForbidden());
        web.perform(post("/api/v1/status")).andExpect(status().isForbidden());
    }
}
