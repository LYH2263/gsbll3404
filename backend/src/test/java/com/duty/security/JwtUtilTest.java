package com.duty.security;

import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private JwtUtil jwtUtil;

    private static final String TEST_SECRET = "test-secret-key-for-unit-test-only-not-for-production-32chars";
    private static final long TEST_EXPIRATION = 3600000L;

    @BeforeEach
    void setUp() throws Exception {
        jwtUtil = new JwtUtil();
        setField(jwtUtil, "secret", TEST_SECRET);
        setField(jwtUtil, "expiration", TEST_EXPIRATION);
    }

    private void setField(Object target, String fieldName, Object value) throws Exception {
        Field field = target.getClass().getDeclaredField(fieldName);
        field.setAccessible(true);
        field.set(target, value);
    }

    @Test
    void generateToken_shouldReturnNonEmptyToken() {
        String token = jwtUtil.generateToken(1L, "admin", "ADMIN");
        assertNotNull(token);
        assertFalse(token.isBlank());
    }

    @Test
    void parseToken_shouldExtractCorrectClaims() {
        String token = jwtUtil.generateToken(42L, "20240001", "COUNSELOR");
        Claims claims = jwtUtil.parseToken(token);

        assertEquals("42", claims.getSubject());
        assertEquals("20240001", claims.get("employeeId", String.class));
        assertEquals("COUNSELOR", claims.get("role", String.class));
    }

    @Test
    void getUserIdFromToken_shouldReturnCorrectUserId() {
        String token = jwtUtil.generateToken(123L, "admin", "ADMIN");
        Long userId = jwtUtil.getUserIdFromToken(token);
        assertEquals(123L, userId);
    }

    @Test
    void validateToken_shouldReturnTrue_forValidToken() {
        String token = jwtUtil.generateToken(1L, "admin", "ADMIN");
        assertTrue(jwtUtil.validateToken(token));
    }

    @Test
    void validateToken_shouldReturnFalse_forTamperedToken() {
        String token = jwtUtil.generateToken(1L, "admin", "ADMIN");
        String tampered = token.substring(0, token.length() - 4) + "XXXX";
        assertFalse(jwtUtil.validateToken(tampered));
    }

    @Test
    void validateToken_shouldReturnFalse_forGarbageString() {
        assertFalse(jwtUtil.validateToken("not.a.valid.jwt"));
    }
}
