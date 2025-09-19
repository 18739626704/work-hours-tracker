package com.workhours.dto;

import lombok.Data;

/**
 * 提莫API响应数据结构
 * 
 * @author WorkHours
 * @since 2025-09-19
 */
@Data
public class HolidayResponse {
    
    /**
     * 响应码，0表示成功
     */
    private Integer code;
    
    /**
     * 节假日数据，key为MM-dd格式，value为节假日详情
     */
    private java.util.Map<String, HolidayDetail> holiday;
    
    /**
     * 节假日详情
     */
    @Data
    public static class HolidayDetail {
        /**
         * 是否为节假日
         */
        private Boolean holiday;
        
        /**
         * 节假日名称
         */
        private String name;
        
        /**
         * 工资倍数
         */
        private Integer wage;
        
        /**
         * 完整日期
         */
        private String date;
        
        /**
         * 休息天数
         */
        private Integer rest;
        
        /**
         * 是否为调休后的补班（holiday=false时存在）
         */
        private Boolean after;
        
        /**
         * 调休的目标节假日
         */
        private String target;
    }
}
