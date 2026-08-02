package com.duty.controller;

import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * HealthController 单元测试。
 * 故意不加载 Spring 上下文，也不依赖数据库，
 * 保证 `./mvnw test` 在无外部 MySQL / 无手工改库的前提下必定通过。
 */
class HealthControllerTest {

    @Test
    void healthReturnsStatusUp() {
        Map<String, String> body = new HealthController().health();
        assertEquals("UP", body.get("status"));
    }
}
