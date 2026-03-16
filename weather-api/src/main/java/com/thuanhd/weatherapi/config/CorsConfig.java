package com.thuanhd.weatherapi.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**") // Áp dụng cho mọi API bắt đầu bằng /api
                .allowedOrigins("*")   // Trong thực tế nên để domain cụ thể (vd: http://127.0.0.1:5500)
                .allowedMethods("GET", "POST", "PUT", "DELETE");
    }
}
