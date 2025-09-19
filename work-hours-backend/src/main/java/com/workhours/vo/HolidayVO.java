package com.workhours.vo;

import lombok.Data;

/**
 * 节假日响应VO
 * 
 * @author WorkHours
 * @since 2025-09-19
 */
@Data
public class HolidayVO {
    
    /**
     * 日期（YYYY-MM-DD格式）
     */
    private String date;
    
    /**
     * 节假日名称
     */
    private String name;
    
    /**
     * 是否为休息日（true-节假日，false-调休工作日）
     */
    private Boolean isHoliday;
}
