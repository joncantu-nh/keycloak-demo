package com.example.treasury.web;

import java.util.Map;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class DemoController {

    @GetMapping("/public")
    Map<String, Object> publicEndpoint() {
        return Map.of(
            "message", "No token required",
            "security", "permitAll"
        );
    }

    @GetMapping("/profile")
    Map<String, Object> profile(@AuthenticationPrincipal Jwt jwt) {
        return Map.of(
            "message", "Valid Keycloak JWT accepted",
            "subject", jwt.getSubject(),
            "username", jwt.getClaimAsString("preferred_username")
        );
    }

    @GetMapping("/analyst")
    Map<String, Object> analyst(@AuthenticationPrincipal Jwt jwt) {
        return Map.of(
            "message", "ANALYST role accepted",
            "username", jwt.getClaimAsString("preferred_username")
        );
    }

    @GetMapping("/admin")
    Map<String, Object> admin(@AuthenticationPrincipal Jwt jwt) {
        return Map.of(
            "message", "ADMIN role accepted",
            "username", jwt.getClaimAsString("preferred_username")
        );
    }
}
