package com.duty.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class DutyScheduleDTO {
    private Long id;

    @NotNull(message = "值班人员不能为空")
    private Long userId;

    @NotBlank(message = "值班日期不能为空")
    private String dutyDate;

    @NotBlank(message = "开始时间不能为空")
    private String startTime;

    @NotBlank(message = "结束时间不能为空")
    private String endTime;

    @NotBlank(message = "校区不能为空")
    private String campus;

    private String location;
    private String dormitoryAddress;
    private String dutyType;
}
