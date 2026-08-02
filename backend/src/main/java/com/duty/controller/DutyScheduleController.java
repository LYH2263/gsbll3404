package com.duty.controller;

import com.duty.common.Result;
import com.duty.dto.DutyScheduleDTO;
import com.duty.entity.DutySchedule;
import com.duty.service.DutyScheduleService;
import com.duty.service.ShiftChangeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/duty")
@RequiredArgsConstructor
public class DutyScheduleController {

    private final DutyScheduleService dutyScheduleService;
    private final ShiftChangeService shiftChangeService;

    @GetMapping("/my")
    public Result<List<DutySchedule>> getMySchedules(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return Result.success(dutyScheduleService.getByUserId(userId));
    }

    @GetMapping("/my/upcoming")
    public Result<List<DutySchedule>> getMyUpcomingSchedules(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        List<DutySchedule> schedules = dutyScheduleService.getUpcomingByUserId(userId);
        schedules.forEach(s -> {
            Map<String, Object> extra = new HashMap<>();
            extra.put("hasPendingChange", shiftChangeService.hasPendingChange(s.getId()));
        });
        return Result.success(schedules);
    }

    @GetMapping("/by-date")
    public Result<List<DutySchedule>> getByDate(@RequestParam String dutyDate,
                                                  @RequestParam(required = false) String campus) {
        return Result.success(dutyScheduleService.getByDate(dutyDate, campus));
    }

    @GetMapping("/by-date-range")
    public Result<List<DutySchedule>> getByDateRange(@RequestParam String startDate,
                                                       @RequestParam String endDate,
                                                       @RequestParam(required = false) Long userId) {
        return Result.success(dutyScheduleService.getByDateRange(startDate, endDate, userId));
    }

    @GetMapping("/search")
    public Result<List<DutySchedule>> searchSchedules(@RequestParam(required = false) String yearMonth,
                                                        @RequestParam(required = false) String keyword) {
        return Result.success(dutyScheduleService.searchSchedules(yearMonth, keyword));
    }

    @GetMapping("/{id}")
    public Result<DutySchedule> getById(@PathVariable Long id) {
        return Result.success(dutyScheduleService.getById(id));
    }

    @PostMapping
    public Result<DutySchedule> addSchedule(@Valid @RequestBody DutyScheduleDTO dto) {
        return Result.success("新增成功", dutyScheduleService.addSchedule(dto));
    }

    @PutMapping("/{id}")
    public Result<DutySchedule> updateSchedule(@PathVariable Long id, @RequestBody DutyScheduleDTO dto) {
        dto.setId(id);
        return Result.success("更新成功", dutyScheduleService.updateSchedule(dto));
    }

    @DeleteMapping("/{id}")
    public Result<Void> deleteSchedule(@PathVariable Long id) {
        boolean hasPending = shiftChangeService.hasPendingChange(id);
        if (hasPending) {
            return Result.error(400, "该值班安排存在待审核的换班申请，无法删除");
        }
        dutyScheduleService.deleteSchedule(id);
        return Result.success("删除成功", null);
    }

    @GetMapping("/check-pending/{scheduleId}")
    public Result<Boolean> checkPendingChange(@PathVariable Long scheduleId) {
        return Result.success(shiftChangeService.hasPendingChange(scheduleId));
    }
}
