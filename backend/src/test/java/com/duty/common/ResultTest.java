package com.duty.common;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class ResultTest {

    @Test
    void successShouldCarryDataAndCode200() {
        Result<String> result = Result.success("ok", "payload");
        assertEquals(200, result.getCode());
        assertEquals("ok", result.getMessage());
        assertEquals("payload", result.getData());
    }

    @Test
    void errorShouldCarryCodeAndMessageWithoutData() {
        Result<Object> result = Result.error(400, "bad request");
        assertEquals(400, result.getCode());
        assertEquals("bad request", result.getMessage());
        assertNull(result.getData());
    }
}
