package com.duty.service.impl;

import com.duty.dto.DutyScheduleDTO;
import com.duty.entity.DutySchedule;
import com.duty.entity.ShiftChange;
import com.duty.mapper.DutyScheduleMapper;
import com.duty.mapper.ShiftChangeMapper;
import com.duty.service.DutyScheduleService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DutyScheduleServiceImpl implements DutyScheduleService {

    private final DutyScheduleMapper dutyScheduleMapper;
    private final ShiftChangeMapper shiftChangeMapper;

    @Override
    public List<DutySchedule> getByUserId(Long userId) {
        return dutyScheduleMapper.findByUserId(userId);
    }

    @Override
    public List<DutySchedule> getByDate(String dutyDate, String campus) {
        return dutyScheduleMapper.findByDate(dutyDate, campus);
    }

    @Override
    public List<DutySchedule> getByDateRange(String startDate, String endDate, Long userId) {
        return dutyScheduleMapper.findByDateRange(startDate, endDate, userId);
    }

    @Override
    public List<DutySchedule> searchSchedules(String yearMonth, String keyword) {
        return dutyScheduleMapper.searchSchedules(yearMonth, keyword);
    }

    @Override
    public List<DutySchedule> getUpcomingByUserId(Long userId) {
        return dutyScheduleMapper.findUpcomingByUserId(userId);
    }

    @Override
    public DutySchedule getById(Long id) {
        DutySchedule schedule = dutyScheduleMapper.selectById(id);
        if (schedule == null) {
            throw new RuntimeException("值班安排不存在");
        }
        return schedule;
    }

    @Override
    @Transactional
    public DutySchedule addSchedule(DutyScheduleDTO dto) {
        DutySchedule schedule = new DutySchedule();
        schedule.setUserId(dto.getUserId());
        schedule.setDutyDate(LocalDate.parse(dto.getDutyDate()));
        schedule.setStartTime(LocalDateTime.parse(dto.getStartTime(), DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        schedule.setEndTime(LocalDateTime.parse(dto.getEndTime(), DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        schedule.setCampus(dto.getCampus());
        schedule.setLocation(dto.getLocation());
        schedule.setDormitoryAddress(dto.getDormitoryAddress());
        schedule.setDutyType(dto.getDutyType() != null ? dto.getDutyType() : "值班");
        schedule.setStatus("未开始");
        schedule.setIsWorkday(isWorkday(schedule.getDutyDate()));
        dutyScheduleMapper.insert(schedule);
        log.info("新增值班安排: scheduleId={}, userId={}, date={}", schedule.getId(), dto.getUserId(), dto.getDutyDate());
        return schedule;
    }

    @Override
    @Transactional
    public DutySchedule updateSchedule(DutyScheduleDTO dto) {
        DutySchedule schedule = dutyScheduleMapper.selectById(dto.getId());
        if (schedule == null) {
            throw new RuntimeException("值班安排不存在");
        }
        if (dto.getUserId() != null) schedule.setUserId(dto.getUserId());
        if (dto.getDutyDate() != null) schedule.setDutyDate(LocalDate.parse(dto.getDutyDate()));
        if (dto.getStartTime() != null) schedule.setStartTime(LocalDateTime.parse(dto.getStartTime(), DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        if (dto.getEndTime() != null) schedule.setEndTime(LocalDateTime.parse(dto.getEndTime(), DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        if (dto.getCampus() != null) schedule.setCampus(dto.getCampus());
        if (dto.getLocation() != null) schedule.setLocation(dto.getLocation());
        if (dto.getDormitoryAddress() != null) schedule.setDormitoryAddress(dto.getDormitoryAddress());
        if (dto.getDutyType() != null) schedule.setDutyType(dto.getDutyType());
        schedule.setIsWorkday(isWorkday(schedule.getDutyDate()));
        dutyScheduleMapper.updateById(schedule);
        log.info("更新值班安排: scheduleId={}", schedule.getId());
        return schedule;
    }

    @Override
    @Transactional
    public void deleteSchedule(Long id) {
        DutySchedule schedule = dutyScheduleMapper.selectById(id);
        if (schedule == null) {
            throw new RuntimeException("值班安排不存在");
        }
        long changeCount = shiftChangeMapper.selectCount(
                new LambdaQueryWrapper<ShiftChange>().eq(ShiftChange::getOriginalScheduleId, id));
        if (changeCount > 0) {
            throw new RuntimeException("该值班安排有关联的换班记录，无法删除");
        }
        dutyScheduleMapper.deleteById(id);
        log.info("删除值班安排: scheduleId={}", id);
    }

    private boolean isWorkday(LocalDate date) {
        int day = date.getDayOfWeek().getValue();
        return day >= 1 && day <= 5;
    }
}
