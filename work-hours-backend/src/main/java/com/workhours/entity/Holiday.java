package com.workhours.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 节假日实体类
 * 
 * @author WorkHours
 * @since 2025-09-19
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("holiday")
public class Holiday {

    /**
     * 节假日ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 日期
     */
    private LocalDate date;

    /**
     * 节假日名称
     */
    private String name;

    /**
     * 是否为休息日（1-节假日，0-调休工作日）
     */
    private Boolean isHoliday;

    /**
     * 年份
     */
    private Integer year;

    /**
     * 创建时间
     */
    private LocalDateTime createTime;
}
