package com.placify.application.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;

@Service
public class JwtService {

    private final SecretKey secretKey;

    public JwtService(@Value("${app.jwt.secret}") String secret) {
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public UserPrincipal parseToken(String token) {
        Claims claims = Jwts.parser()
            .verifyWith(secretKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();

        return new UserPrincipal(
            claims.get("userId", Number.class).longValue(),
            claims.getSubject(),
            claims.get("fullName", String.class),
            claims.get("role", String.class),
            claims.get("universityId", Number.class).longValue(),
            claims.get("universityCode", String.class),
            claims.get("universityShortName", String.class)
        );
    }
}
