package com.duty.controller;

import com.duty.common.Result;
import com.duty.dto.ShiftChangeDTO;
import com.duty.entity.ShiftChange;
import com.duty.service.ShiftChangeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/shift-change")
@RequiredArgsConstructor
public class ShiftChangeController {

    private final ShiftChangeService shiftChangeService;

    @PostMapping
    public Result<ShiftChange> applyShiftChange(Authentication auth, @Valid @RequestBody ShiftChangeDTO dto) {
        Long userId = (Long) auth.getPrincipal();
        return Result.success("换班申请已提交", shiftChangeService.applyShiftChange(userId, dto));
    }

    @GetMapping("/my")
    public Result<List<ShiftChange>> getMyChanges(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return Result.success(shiftChangeService.getByApplicantId(userId));
    }

    @GetMapping("/pending")
    public Result<List<ShiftChange>> getPendingChanges() {
        return Result.success(shiftChangeService.getPendingChanges());
    }

    @GetMapping("/history")
    public Result<List<ShiftChange>> getHistoryRecords(@RequestParam(required = false) String startDate,
                                                        @RequestParam(required = false) String endDate) {
        return Result.success(shiftChangeService.getHistoryRecords(startDate, endDate));
    }

    @PostMapping("/{id}/approve")
    public Result<ShiftChange> approveChange(@PathVariable Long id, Authentication auth) {
        Long adminId = (Long) auth.getPrincipal();
        return Result.success("审批通过", shiftChangeService.approveChange(id, adminId));
    }

    @PostMapping("/{id}/reject")
    public Result<ShiftChange> rejectChange(@PathVariable Long id, Authentication auth) {
        Long adminId = (Long) auth.getPrincipal();
        return Result.success("已拒绝", shiftChangeService.rejectChange(id, adminId));
    }

    @PostMapping("/{id}/execute")
    public Result<ShiftChange> executeChange(@PathVariable Long id, Authentication auth) {
        Long adminId = (Long) auth.getPrincipal();
        return Result.success("换班已执行", shiftChangeService.executeChange(id, adminId));
    }

    @GetMapping("/{id}")
    public Result<ShiftChange> getDetail(@PathVariable Long id) {
        return Result.success(shiftChangeService.getDetailById(id));
    }
}
