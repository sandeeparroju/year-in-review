package dev.yearinreview;

import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class AppConfig implements WebMvcConfigurer {
    private final String[] allowedOrigins;

    public AppConfig(@Value("${app.cors.allowed-origins}") String[] allowedOrigins) {
        this.allowedOrigins = allowedOrigins;
    }

    @Bean
    RateLimiter memoryLimiter() {
        return new RateLimiter(5, Duration.ofMinutes(1));      // 5 new memories / minute / IP
    }

    @Bean
    RateLimiter reactionLimiter() {
        return new RateLimiter(60, Duration.ofMinutes(1));     // 60 reactions / minute / IP
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins(allowedOrigins)
            .allowedMethods("GET", "POST", "DELETE", "OPTIONS")
            .allowedHeaders("Content-Type", "X-Admin-Token")
            .maxAge(3600);
    }
}
