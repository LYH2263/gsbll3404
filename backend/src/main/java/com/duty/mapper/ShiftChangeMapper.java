package com.duty.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.duty.entity.ShiftChange;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface ShiftChangeMapper extends BaseMapper<ShiftChange> {

    List<ShiftChange> findByApplicantId(@Param("applicantId") Long applicantId);

    List<ShiftChange> findPendingChanges();

    List<ShiftChange> findHistoryRecords(@Param("startDate") String startDate,
                                          @Param("endDate") String endDate);

    ShiftChange findDetailById(@Param("id") Long id);
}
