package com.workhours.config;

import cn.dev33.satoken.interceptor.SaInterceptor;
import cn.dev33.satoken.router.SaRouter;
import cn.dev33.satoken.stp.StpUtil;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * SaToken权限认证配置
 *
 * @author WorkHours
 * @since 2025-09-19
 */
@Configuration
public class SaTokenConfig implements WebMvcConfigurer {
    
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        // 注册 Sa-Token 拦截器，打开注解式鉴权功能
        registry.addInterceptor(new SaInterceptor(handle -> {
            // 指定一条 match 规则
            SaRouter
                .match("/**")    // 拦截的 path 列表，可以写多个
                .notMatch(
                    "/api/auth/login",           // 登录接口
                    "/swagger-ui.html",          // SpringDoc UI页面
                    "/swagger-ui/**",            // SpringDoc UI 资源
                    "/v3/api-docs",              // OpenAPI 3.0 文档数据
                    "/v3/api-docs/**",           // OpenAPI 文档相关
                    "/swagger-resources/**",     // API文档资源
                    "/webjars/**",               // WebJars 静态资源
                    "/favicon.ico"               // 网站图标
                )
                .check(r -> StpUtil.checkLogin());        // 要执行的校验动作，可以写完整的 lambda 表达式
                
        })).addPathPatterns("/**");
    }
}
