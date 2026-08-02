package com.duty.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.duty.dto.LoginRequest;
import com.duty.dto.MemberDTO;
import com.duty.dto.RegisterRequest;
import com.duty.entity.DutySchedule;
import com.duty.entity.ShiftChange;
import com.duty.entity.User;
import com.duty.mapper.DutyScheduleMapper;
import com.duty.mapper.ShiftChangeMapper;
import com.duty.mapper.UserMapper;
import com.duty.security.JwtUtil;
import com.duty.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserMapper userMapper;
    private final DutyScheduleMapper dutyScheduleMapper;
    private final ShiftChangeMapper shiftChangeMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Override
    public Map<String, Object> login(LoginRequest request) {
        User user = userMapper.findByEmployeeId(request.getEmployeeId());
        if (user == null) {
            throw new RuntimeException("工号或密码错误");
        }
        if (!"启用".equals(user.getAccountStatus())) {
            throw new RuntimeException("账号已被禁用，请联系管理员");
        }
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("工号或密码错误");
        }
        String token = jwtUtil.generateToken(user.getId(), user.getEmployeeId(), user.getCurrentRole());
        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("user", sanitizeUser(user));
        log.info("用户登录成功: employeeId={}, role={}", user.getEmployeeId(), user.getCurrentRole());
        return result;
    }

    @Override
    @Transactional
    public User register(RegisterRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("两次输入的密码不一致");
        }
        if (!isValidPassword(request.getPassword())) {
            throw new RuntimeException("密码需为8~16位，且包含数字、大写字母、小写字母、符号(?!@;)中的至少2种");
        }
        User existing = userMapper.findByEmployeeId(request.getEmployeeId());
        if (existing != null) {
            throw new RuntimeException("该工号已被注册");
        }
        User user = new User();
        user.setName(request.getName());
        user.setEmployeeId(request.getEmployeeId());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setDepartment(request.getDepartment());
        user.setSystemRole("COUNSELOR");
        user.setCurrentRole("COUNSELOR");
        user.setJobStatus("在岗");
        user.setAccountStatus("启用");
        userMapper.insert(user);
        log.info("新用户注册成功: employeeId={}, name={}", user.getEmployeeId(), user.getName());
        return sanitizeUser(user);
    }

    @Override
    public User getUserById(Long id) {
        User user = userMapper.selectById(id);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }
        return sanitizeUser(user);
    }

    @Override
    public User getUserByEmployeeId(String employeeId) {
        return userMapper.findByEmployeeId(employeeId);
    }

    @Override
    @Transactional
    public void switchRole(Long userId, String role) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }
        if ("ADMIN".equals(user.getSystemRole()) && !"ADMIN".equals(role)) {
            throw new RuntimeException("管理员不能切换为其他角色");
        }
        user.setCurrentRole(role);
        userMapper.updateById(user);
        log.info("用户角色切换成功: userId={}, newRole={}", userId, role);
    }

    @Override
    public List<User> searchMembers(String department, String counselorType, String jobStatus, String keyword) {
        List<User> users = userMapper.searchMembers(department, counselorType, jobStatus, keyword);
        users.forEach(u -> u.setPassword(null));
        return users;
    }

    @Override
    @Transactional
    public User addMember(MemberDTO dto) {
        User existing = userMapper.findByEmployeeId(dto.getEmployeeId());
        if (existing != null) {
            throw new RuntimeException("该工号已存在");
        }
        User user = new User();
        user.setName(dto.getName());
        user.setEmployeeId(dto.getEmployeeId());
        user.setPassword(passwordEncoder.encode(dto.getPassword() != null ? dto.getPassword() : "Abc@1234"));
        user.setDepartment(dto.getDepartment());
        user.setPhone(dto.getPhone());
        user.setPosition(dto.getPosition());
        user.setCounselorType(dto.getCounselorType());
        user.setJobStatus(dto.getJobStatus() != null ? dto.getJobStatus() : "在岗");
        user.setSystemRole(dto.getSystemRole() != null ? dto.getSystemRole() : "COUNSELOR");
        user.setCurrentRole(user.getSystemRole());
        user.setJurisdiction(dto.getJurisdiction());
        user.setAccountStatus(dto.getAccountStatus() != null ? dto.getAccountStatus() : "启用");
        userMapper.insert(user);
        log.info("添加成员成功: employeeId={}, name={}", user.getEmployeeId(), user.getName());
        return sanitizeUser(user);
    }

    @Override
    @Transactional
    public User updateMember(MemberDTO dto) {
        User user = userMapper.selectById(dto.getId());
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }
        if (dto.getName() != null) user.setName(dto.getName());
        if (dto.getDepartment() != null) user.setDepartment(dto.getDepartment());
        if (dto.getPhone() != null) user.setPhone(dto.getPhone());
        if (dto.getPosition() != null) user.setPosition(dto.getPosition());
        if (dto.getCounselorType() != null) user.setCounselorType(dto.getCounselorType());
        if (dto.getJobStatus() != null) user.setJobStatus(dto.getJobStatus());
        if (dto.getSystemRole() != null) user.setSystemRole(dto.getSystemRole());
        if (dto.getJurisdiction() != null) user.setJurisdiction(dto.getJurisdiction());
        if (dto.getAccountStatus() != null) user.setAccountStatus(dto.getAccountStatus());
        if (dto.getPassword() != null && !dto.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(dto.getPassword()));
        }
        userMapper.updateById(user);
        log.info("更新成员信息成功: userId={}", user.getId());
        return sanitizeUser(user);
    }

    @Override
    @Transactional
    public void deleteMember(Long id) {
        User user = userMapper.selectById(id);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }
        if ("ADMIN".equals(user.getSystemRole())) {
            throw new RuntimeException("不能删除管理员账号");
        }
        long scheduleCount = dutyScheduleMapper.selectCount(
                new LambdaQueryWrapper<DutySchedule>().eq(DutySchedule::getUserId, id));
        if (scheduleCount > 0) {
            throw new RuntimeException("该成员有 " + scheduleCount + " 条值班记录，无法删除");
        }
        long changeCount = shiftChangeMapper.selectCount(
                new LambdaQueryWrapper<ShiftChange>()
                        .eq(ShiftChange::getApplicantId, id)
                        .or().eq(ShiftChange::getTargetId, id));
        if (changeCount > 0) {
            throw new RuntimeException("该成员有关联的换班记录，无法删除");
        }
        userMapper.deleteById(id);
        log.info("删除成员成功: userId={}", id);
    }

    @Override
    public List<User> searchColleagues(String keyword, Long excludeUserId) {
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.ne(User::getId, excludeUserId);
        wrapper.eq(User::getAccountStatus, "启用");
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(User::getName, keyword).or().like(User::getEmployeeId, keyword));
        }
        List<User> users = userMapper.selectList(wrapper);
        users.forEach(u -> u.setPassword(null));
        return users;
    }

    private boolean isValidPassword(String password) {
        if (password.length() < 8 || password.length() > 16) return false;
        int categoryCount = 0;
        if (password.matches(".*\\d.*")) categoryCount++;
        if (password.matches(".*[A-Z].*")) categoryCount++;
        if (password.matches(".*[a-z].*")) categoryCount++;
        if (password.matches(".*[?!@;].*")) categoryCount++;
        return categoryCount >= 2;
    }

    private User sanitizeUser(User user) {
        user.setPassword(null);
        return user;
    }
}
