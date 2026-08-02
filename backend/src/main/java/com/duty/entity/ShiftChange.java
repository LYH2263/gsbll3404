package com.duty.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@TableName("shift_change")
public class ShiftChange {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long applicantId;
    private Long targetId;
    private Long originalScheduleId;
    private Long targetScheduleId;
    private String reason;
    private String status;
    private Long adminId;
    private LocalDateTime executedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private String applicantName;
    @TableField(exist = false)
    private String applicantEmployeeId;
    @TableField(exist = false)
    private String targetName;
    @TableField(exist = false)
    private String targetEmployeeId;
    @TableField(exist = false)
    private DutySchedule originalSchedule;
    @TableField(exist = false)
    private DutySchedule targetSchedule;
}
