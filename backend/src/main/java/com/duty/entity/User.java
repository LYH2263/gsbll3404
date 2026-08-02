package com.duty.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("sys_user")
public class User {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private String employeeId;
    private String password;
    private String department;
    private String phone;
    private String position;
    private String counselorType;
    private String jobStatus;
    private String systemRole;
    private String currentRole;
    private String jurisdiction;
    private String accountStatus;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
