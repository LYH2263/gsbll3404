package com.duty.service;

import com.duty.dto.LoginRequest;
import com.duty.dto.MemberDTO;
import com.duty.dto.RegisterRequest;
import com.duty.entity.User;

import java.util.List;
import java.util.Map;

public interface UserService {
    Map<String, Object> login(LoginRequest request);
    User register(RegisterRequest request);
    User getUserById(Long id);
    User getUserByEmployeeId(String employeeId);
    void switchRole(Long userId, String role);
    List<User> searchMembers(String department, String counselorType, String jobStatus, String keyword);
    User addMember(MemberDTO dto);
    User updateMember(MemberDTO dto);
    void deleteMember(Long id);
    List<User> searchColleagues(String keyword, Long excludeUserId);
}
