package com.duty.dto;

import lombok.Data;

@Data
public class MemberDTO {
    private Long id;
    private String name;
    private String employeeId;
    private String department;
    private String phone;
    private String position;
    private String counselorType;
    private String jobStatus;
    private String systemRole;
    private String jurisdiction;
    private String accountStatus;
    private String password;
}
