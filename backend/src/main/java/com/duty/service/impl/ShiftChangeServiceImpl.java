package com.duty.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.duty.dto.ShiftChangeDTO;
import com.duty.entity.DutySchedule;
import com.duty.entity.ShiftChange;
import com.duty.mapper.DutyScheduleMapper;
import com.duty.mapper.ShiftChangeMapper;
import com.duty.service.ShiftChangeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ShiftChangeServiceImpl implements ShiftChangeService {

    private final ShiftChangeMapper shiftChangeMapper;
    private final DutyScheduleMapper dutyScheduleMapper;

    @Override
    @Transactional
    public ShiftChange applyShiftChange(Long applicantId, ShiftChangeDTO dto) {
        if (hasPendingChange(dto.getOriginalScheduleId())) {
            throw new RuntimeException("该值班安排已有待审核的换班申请");
        }
        DutySchedule originalSchedule = dutyScheduleMapper.selectById(dto.getOriginalScheduleId());
        if (originalSchedule == null) {
            throw new RuntimeException("原值班安排不存在");
        }
        ShiftChange change = new ShiftChange();
        change.setApplicantId(applicantId);
        change.setTargetId(dto.getTargetId());
        change.setOriginalScheduleId(dto.getOriginalScheduleId());
        change.setTargetScheduleId(dto.getTargetScheduleId());
        change.setReason(dto.getReason());
        change.setStatus("审核中");
        shiftChangeMapper.insert(change);
        log.info("提交换班申请: changeId={}, applicantId={}, targetId={}", change.getId(), applicantId, dto.getTargetId());
        return change;
    }

    @Override
    public List<ShiftChange> getByApplicantId(Long applicantId) {
        return shiftChangeMapper.findByApplicantId(applicantId);
    }

    @Override
    public List<ShiftChange> getPendingChanges() {
        return shiftChangeMapper.findPendingChanges();
    }

    @Override
    public List<ShiftChange> getHistoryRecords(String startDate, String endDate) {
        return shiftChangeMapper.findHistoryRecords(startDate, endDate);
    }

    @Override
    @Transactional
    public ShiftChange approveChange(Long id, Long adminId) {
        ShiftChange change = shiftChangeMapper.selectById(id);
        if (change == null) {
            throw new RuntimeException("换班申请不存在");
        }
        if (!"审核中".equals(change.getStatus())) {
            throw new RuntimeException("该申请不在审核中状态");
        }
        change.setStatus("已通过");
        change.setAdminId(adminId);
        shiftChangeMapper.updateById(change);
        log.info("换班申请已通过: changeId={}, adminId={}", id, adminId);
        return shiftChangeMapper.findDetailById(id);
    }

    @Override
    @Transactional
    public ShiftChange rejectChange(Long id, Long adminId) {
        ShiftChange change = shiftChangeMapper.selectById(id);
        if (change == null) {
            throw new RuntimeException("换班申请不存在");
        }
        if (!"审核中".equals(change.getStatus())) {
            throw new RuntimeException("该申请不在审核中状态");
        }
        change.setStatus("已拒绝");
        change.setAdminId(adminId);
        shiftChangeMapper.updateById(change);
        log.info("换班申请已拒绝: changeId={}, adminId={}", id, adminId);
        return shiftChangeMapper.findDetailById(id);
    }

    @Override
    @Transactional
    public ShiftChange executeChange(Long id, Long adminId) {
        ShiftChange change = shiftChangeMapper.selectById(id);
        if (change == null) {
            throw new RuntimeException("换班申请不存在");
        }
        if (!"已通过".equals(change.getStatus()) && !"审核中".equals(change.getStatus())) {
            throw new RuntimeException("该申请无法执行换班");
        }
        DutySchedule originalSchedule = dutyScheduleMapper.selectById(change.getOriginalScheduleId());
        if (originalSchedule != null) {
            Long originalUserId = originalSchedule.getUserId();
            originalSchedule.setUserId(change.getTargetId());
            dutyScheduleMapper.updateById(originalSchedule);

            if (change.getTargetScheduleId() != null) {
                DutySchedule targetSchedule = dutyScheduleMapper.selectById(change.getTargetScheduleId());
                if (targetSchedule != null) {
                    targetSchedule.setUserId(originalUserId);
                    dutyScheduleMapper.updateById(targetSchedule);
                }
            }
        }
        change.setStatus("已执行");
        change.setAdminId(adminId);
        change.setExecutedAt(LocalDateTime.now());
        shiftChangeMapper.updateById(change);
        log.info("换班已执行: changeId={}, adminId={}", id, adminId);
        return shiftChangeMapper.findDetailById(id);
    }

    @Override
    public ShiftChange getDetailById(Long id) {
        return shiftChangeMapper.findDetailById(id);
    }

    @Override
    public boolean hasPendingChange(Long scheduleId) {
        LambdaQueryWrapper<ShiftChange> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShiftChange::getOriginalScheduleId, scheduleId);
        wrapper.eq(ShiftChange::getStatus, "审核中");
        return shiftChangeMapper.selectCount(wrapper) > 0;
    }
}
