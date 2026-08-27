package com.example.treasury.config;

import static org.assertj.core.api.Assertions.assertThat;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;

class SecurityConfigTest {
    @Test
    void convertsKeycloakRealmRolesToSpringRoleAuthorities() {
        Jwt jwt = new Jwt("token", Instant.now(), Instant.now().plusSeconds(60), Map.of("alg", "none"),
                Map.of("sub", "123", "realm_access", Map.of("roles", List.of("user", "analyst"))));
        var authorities = new SecurityConfig.RealmRoleConverter().convert(jwt);
        assertThat(authorities).extracting("authority").containsExactly("ROLE_user", "ROLE_analyst");
    }
}
