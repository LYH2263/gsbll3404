package com.duty.controller;

import com.duty.mapper.DutyScheduleMapper;
import com.duty.mapper.ShiftChangeMapper;
import com.duty.mapper.UserMapper;
import com.duty.security.JwtUtil;
import com.duty.security.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 健康检查切片测试：仅加载 Web 层，不依赖真实 MySQL。
 * JwtUtil 以 Mock 顶替（JwtAuthenticationFilter 的构造依赖），匿名请求应被 SecurityConfig 放行。
 */
@WebMvcTest(HealthController.class)
@Import(SecurityConfig.class)
class HealthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private JwtUtil jwtUtil;

    // 主类上的 @MapperScan 会将 Mapper 注册进切片上下文，Mock 顶替以避免依赖真实 SqlSessionFactory
    @MockBean
    private UserMapper userMapper;

    @MockBean
    private DutyScheduleMapper dutyScheduleMapper;

    @MockBean
    private ShiftChangeMapper shiftChangeMapper;

    @Test
    void healthShouldReturnUp() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }
}
