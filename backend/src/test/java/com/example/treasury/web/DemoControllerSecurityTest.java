package com.example.treasury.web;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class DemoControllerSecurityTest {
    @Autowired MockMvc mvc;

    // Prevent test startup from contacting a live OIDC issuer.
    @MockBean JwtDecoder jwtDecoder;

    @Test
    void publicEndpointNeedsNoToken() throws Exception {
        mvc.perform(get("/api/public")).andExpect(status().isOk());
    }

    @Test
    void profileRejectsAnonymousUser() throws Exception {
        mvc.perform(get("/api/profile")).andExpect(status().isUnauthorized());
    }

    @Test
    void profileAcceptsValidJwt() throws Exception {
        mvc.perform(get("/api/profile").with(jwt().jwt(j -> j
                .subject("123")
                .claim("preferred_username", "jon"))))
                .andExpect(status().isOk());
    }

    @Test
    void analystRequiresAnalystRole() throws Exception {
        mvc.perform(get("/api/analyst").with(jwt()))
                .andExpect(status().isForbidden());
    }

    @Test
    void analystAllowsAnalystRole() throws Exception {
        mvc.perform(get("/api/analyst").with(jwt()
                .authorities(new SimpleGrantedAuthority("ROLE_analyst"))
                .jwt(j -> j.subject("123").claim("preferred_username", "jon"))))
                .andExpect(status().isOk());
    }

    @Test
    void adminRejectsAnalyst() throws Exception {
        mvc.perform(get("/api/admin").with(jwt()
                .authorities(new SimpleGrantedAuthority("ROLE_analyst"))))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminAllowsAdminRole() throws Exception {
        mvc.perform(get("/api/admin").with(jwt()
                .authorities(new SimpleGrantedAuthority("ROLE_admin"))
                .jwt(j -> j.subject("456").claim("preferred_username", "alice"))))
                .andExpect(status().isOk());
    }
}
