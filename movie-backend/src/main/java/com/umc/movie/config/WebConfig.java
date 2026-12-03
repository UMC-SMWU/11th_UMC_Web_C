package com.umc.movie.config;
import com.umc.movie.interceptor.AuthInterceptor;
import com.umc.movie.resolver.LoginMemberArgumentResolver;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import java.util.List;
@Configuration @RequiredArgsConstructor
public class WebConfig implements WebMvcConfigurer {
    private final AuthInterceptor authInterceptor;
    private final LoginMemberArgumentResolver loginMemberArgumentResolver;
    @Value("${app.cors.allowed-origins}") private String[] origins;
    @Value("${app.cors.enabled:true}") private boolean corsEnabled;
    @Override public void addCorsMappings(CorsRegistry registry) {
        if(corsEnabled) registry.addMapping("/**").allowedOrigins(origins)
            .allowedMethods("GET","POST","PATCH","DELETE","OPTIONS").allowedHeaders("*");
    }
    @Override public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(authInterceptor).addPathPatterns("/**");
    }
    @Override public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
        resolvers.add(loginMemberArgumentResolver);
    }
}
