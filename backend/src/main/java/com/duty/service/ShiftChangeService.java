package com.duty.service;

import com.duty.dto.ShiftChangeDTO;
import com.duty.entity.ShiftChange;

import java.util.List;

public interface ShiftChangeService {
    ShiftChange applyShiftChange(Long applicantId, ShiftChangeDTO dto);
    List<ShiftChange> getByApplicantId(Long applicantId);
    List<ShiftChange> getPendingChanges();
    List<ShiftChange> getHistoryRecords(String startDate, String endDate);
    ShiftChange approveChange(Long id, Long adminId);
    ShiftChange rejectChange(Long id, Long adminId);
    ShiftChange executeChange(Long id, Long adminId);
    ShiftChange getDetailById(Long id);
    boolean hasPendingChange(Long scheduleId);
}
