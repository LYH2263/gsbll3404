package com.duty.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.duty.entity.DutySchedule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface DutyScheduleMapper extends BaseMapper<DutySchedule> {

    List<DutySchedule> findByUserId(@Param("userId") Long userId);

    List<DutySchedule> findByDate(@Param("dutyDate") String dutyDate, @Param("campus") String campus);

    List<DutySchedule> findByDateRange(@Param("startDate") String startDate,
                                        @Param("endDate") String endDate,
                                        @Param("userId") Long userId);

    List<DutySchedule> searchSchedules(@Param("yearMonth") String yearMonth,
                                        @Param("keyword") String keyword);

    List<DutySchedule> findUpcomingByUserId(@Param("userId") Long userId);
}
