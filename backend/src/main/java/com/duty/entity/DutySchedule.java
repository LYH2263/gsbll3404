package com.duty.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("duty_schedule")
public class DutySchedule {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private LocalDate dutyDate;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String campus;
    private String location;
    private String dormitoryAddress;
    private String dutyType;
    private String status;
    private Boolean isWorkday;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private String userName;
    @TableField(exist = false)
    private String employeeId;
    @TableField(exist = false)
    private String department;
    @TableField(exist = false)
    private String phone;
}
