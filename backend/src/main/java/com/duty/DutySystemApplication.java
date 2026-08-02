package com.duty;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.duty.mapper")
public class DutySystemApplication {
    public static void main(String[] args) {
        SpringApplication.run(DutySystemApplication.class, args);
    }
}
