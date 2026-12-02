package com.placify.auth.security;

import com.placify.auth.model.Role;
import com.placify.auth.model.University;
import com.placify.auth.model.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey secretKey;
    private final long expirationMs;

    public JwtService(
        @Value("${app.jwt.secret}") String secret,
        @Value("${app.jwt.expiration-ms}") long expirationMs
    ) {
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
    }

    public String generateToken(User user) {
        University university = user.getUniversity();
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
            .subject(user.getEmail())
            .claim("userId", user.getId())
            .claim("fullName", user.getFullName())
            .claim("role", user.getRole().name())
            .claim("universityId", university.getId())
            .claim("universityCode", university.getCode())
            .claim("universityShortName", university.getShortName())
            .claim("universityName", university.getName())
            .issuedAt(now)
            .expiration(expiry)
            .signWith(secretKey)
            .compact();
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
            Role.valueOf(claims.get("role", String.class)),
            claims.get("universityId", Number.class).longValue(),
            claims.get("universityCode", String.class),
            claims.get("universityShortName", String.class),
            claims.get("universityName", String.class)
        );
    }
}
