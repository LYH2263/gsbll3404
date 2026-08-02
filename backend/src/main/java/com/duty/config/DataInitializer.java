package com.duty.config;

import com.duty.entity.User;
import com.duty.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        log.info("开始初始化用户密码...");
        List<User> users = userMapper.selectList(null);
        for (User user : users) {
            if ("PLACEHOLDER".equals(user.getPassword()) || !user.getPassword().startsWith("$2a$")) {
                String defaultPassword = "admin".equals(user.getEmployeeId()) ? "123456" : "Abc@1234";
                user.setPassword(passwordEncoder.encode(defaultPassword));
                userMapper.updateById(user);
                log.info("已初始化用户密码: employeeId={}, name={}", user.getEmployeeId(), user.getName());
            }
        }
        log.info("用户密码初始化完成");
    }
}
