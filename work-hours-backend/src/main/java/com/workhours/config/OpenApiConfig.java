package com.workhours.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * SpringDoc OpenAPI 3.0文档配置
 * 替代传统的SpringFox Swagger，更好地支持Spring Boot 2.7+
 *
 * @author WorkHours
 * @since 2025-09-19
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("工作时间记录系统 API文档")
                        .description("出差工作时间记录和管理系统的后端接口文档 - 基于SpringDoc OpenAPI 3.0")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("WorkHours")
                                .email("")
                                .url("")));
    }
}
