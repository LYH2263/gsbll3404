package com.duty.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ShiftChangeDTO {
    @NotNull(message = "目标换班人不能为空")
    private Long targetId;

    @NotNull(message = "原值班安排不能为空")
    private Long originalScheduleId;

    private Long targetScheduleId;
    private String reason;
}
