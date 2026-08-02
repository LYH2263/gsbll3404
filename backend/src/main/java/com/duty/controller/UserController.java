package com.duty.controller;

import com.duty.common.Result;
import com.duty.dto.MemberDTO;
import com.duty.entity.User;
import com.duty.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/info")
    public Result<User> getUserInfo(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return Result.success(userService.getUserById(userId));
    }

    @PostMapping("/switch-role")
    public Result<Void> switchRole(Authentication auth, @RequestBody Map<String, String> request) {
        Long userId = (Long) auth.getPrincipal();
        String role = request.get("role");
        if (role == null || role.isEmpty()) {
            return Result.error(400, "角色不能为空");
        }
        userService.switchRole(userId, role);
        return Result.success("角色切换成功", null);
    }

    @GetMapping("/colleagues")
    public Result<List<User>> searchColleagues(Authentication auth,
                                                @RequestParam(required = false) String keyword) {
        Long userId = (Long) auth.getPrincipal();
        return Result.success(userService.searchColleagues(keyword, userId));
    }

    @GetMapping("/members")
    public Result<List<User>> searchMembers(@RequestParam(required = false) String department,
                                             @RequestParam(required = false) String counselorType,
                                             @RequestParam(required = false) String jobStatus,
                                             @RequestParam(required = false) String keyword) {
        return Result.success(userService.searchMembers(department, counselorType, jobStatus, keyword));
    }

    @PostMapping("/members")
    public Result<User> addMember(@RequestBody MemberDTO dto) {
        return Result.success("添加成功", userService.addMember(dto));
    }

    @PutMapping("/members/{id}")
    public Result<User> updateMember(@PathVariable Long id, @RequestBody MemberDTO dto) {
        dto.setId(id);
        return Result.success("更新成功", userService.updateMember(dto));
    }

    @DeleteMapping("/members/{id}")
    public Result<Void> deleteMember(@PathVariable Long id) {
        userService.deleteMember(id);
        return Result.success("删除成功", null);
    }

    @GetMapping("/members/{id}")
    public Result<User> getMemberDetail(@PathVariable Long id) {
        return Result.success(userService.getUserById(id));
    }
}
