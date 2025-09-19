package com.workhours.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.workhours.entity.User;
import org.apache.ibatis.annotations.Mapper;

/**
 * 用户数据访问层
 *
 * @author WorkHours
 * @since 2025-09-19
 */
@Mapper
public interface UserMapper extends BaseMapper<User> {
}
