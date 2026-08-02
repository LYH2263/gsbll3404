package com.duty.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "姓名不能为空")
    private String name;

    @NotBlank(message = "工号不能为空")
    private String employeeId;

    @NotBlank(message = "所在单位不能为空")
    private String department;

    @NotBlank(message = "密码不能为空")
    @Size(min = 8, max = 16, message = "密码长度需为8~16位")
    private String password;

    @NotBlank(message = "确认密码不能为空")
    private String confirmPassword;
}
