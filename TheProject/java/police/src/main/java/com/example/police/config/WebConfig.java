package com.example.police.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // חשוב: הנתיב חייב להסתיים בלוכסן (/)
        registry.addResourceHandler("/api/media/**")
                .addResourceLocations("file:/T:/Group B/Java_advanced/יעלי רוזנר/יב אייר/assets/");
    }
}