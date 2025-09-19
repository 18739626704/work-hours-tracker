package com.workhours.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.workhours.entity.Holiday;
import org.apache.ibatis.annotations.Mapper;

/**
 * 节假日Mapper接口
 * 
 * @author WorkHours
 * @since 2025-09-19
 */
@Mapper
public interface HolidayMapper extends BaseMapper<Holiday> {

}
