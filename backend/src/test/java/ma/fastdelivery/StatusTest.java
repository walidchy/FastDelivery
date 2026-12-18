package ma.fastdelivery;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.CannotGetJdbcConnectionException;
import static org.mockito.Mockito.*;
import static org.assertj.core.api.Assertions.assertThat;

class StatusTest {
    @Test void unavailableOrMissingMarkerFailsClosed() {
        var db = mock(JdbcTemplate.class);
        when(db.queryForObject(anyString(), eq(Boolean.class))).thenReturn(false)
            .thenThrow(new CannotGetJdbcConnectionException("private"));
        var api = new Status(db);
        assertThat(api.check().getStatusCode().value()).isEqualTo(503);
        var failure = api.check();
        assertThat(failure.getStatusCode().value()).isEqualTo(503);
        assertThat(failure.getBody().toString()).doesNotContain("private");
    }
}
