package com.workhours.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.workhours.entity.RestRecord;
import org.apache.ibatis.annotations.Mapper;

/**
 * 休息记录数据访问层
 *
 * @author WorkHours
 * @since 2025-09-19
 */
@Mapper
public interface RestRecordMapper extends BaseMapper<RestRecord> {
}
