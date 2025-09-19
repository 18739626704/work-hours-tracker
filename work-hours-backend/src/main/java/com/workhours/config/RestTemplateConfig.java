package com.workhours.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

/**
 * RestTemplate配置类
 * 
 * @author WorkHours
 * @since 2025-09-19
 */
@Configuration
public class RestTemplateConfig {

    /**
     * 配置RestTemplate Bean，用于HTTP请求
     * 
     * @return RestTemplate实例
     */
    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}
