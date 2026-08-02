package com.duty.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.duty.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface UserMapper extends BaseMapper<User> {

    @Select("SELECT * FROM sys_user WHERE employee_id = #{employeeId}")
    User findByEmployeeId(@Param("employeeId") String employeeId);

    List<User> searchMembers(@Param("department") String department,
                             @Param("counselorType") String counselorType,
                             @Param("jobStatus") String jobStatus,
                             @Param("keyword") String keyword);
}
