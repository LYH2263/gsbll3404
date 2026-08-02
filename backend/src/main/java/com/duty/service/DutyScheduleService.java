package com.duty.service;

import com.duty.dto.DutyScheduleDTO;
import com.duty.entity.DutySchedule;

import java.util.List;

public interface DutyScheduleService {
    List<DutySchedule> getByUserId(Long userId);
    List<DutySchedule> getByDate(String dutyDate, String campus);
    List<DutySchedule> getByDateRange(String startDate, String endDate, Long userId);
    List<DutySchedule> searchSchedules(String yearMonth, String keyword);
    List<DutySchedule> getUpcomingByUserId(Long userId);
    DutySchedule getById(Long id);
    DutySchedule addSchedule(DutyScheduleDTO dto);
    DutySchedule updateSchedule(DutyScheduleDTO dto);
    void deleteSchedule(Long id);
}
