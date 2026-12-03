package com.umc.movie.interceptor;
import com.umc.movie.exception.ApiException;
import com.umc.movie.util.JwtUtil;
import jakarta.servlet.http.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component @RequiredArgsConstructor
public class AuthInterceptor implements HandlerInterceptor {
    public static final String MEMBER_ID="memberId";
    private final JwtUtil jwtUtil;
    @Override
    public boolean preHandle(HttpServletRequest request,HttpServletResponse response,Object handler) {
        String method=request.getMethod();
        String path=request.getRequestURI().substring(request.getContextPath().length());
        if (method.equals("OPTIONS")) return true;
        // 공개 경로도 메서드까지 구분합니다. 나중에 GET /members가 추가되어도 자동 공개되지 않습니다.
        if (method.equals("POST") && (path.equals("/auth/login") || path.equals("/members"))) return true;
        if (method.equals("GET") && (path.matches("/members/(email|nickname)/[^/]+")
                || path.matches("/members/[^/]+/ratings"))) return true;
        // Swagger 문서의 GET만 공개합니다. 업무 API의 인증 규칙은 유지합니다.
        if (method.equals("GET") && (path.equals("/swagger-ui.html") || path.startsWith("/swagger-ui/")
                || path.equals("/v3/api-docs") || path.startsWith("/v3/api-docs/"))) return true;
        if (path.equals("/error")) return true;
        String header=request.getHeader("Authorization");
        if(header==null || !header.startsWith("Bearer ") || header.substring(7).isBlank())
            throw new ApiException(HttpStatus.UNAUTHORIZED,"AUTH401_2","로그인이 필요한 요청입니다.");
        request.setAttribute(MEMBER_ID,jwtUtil.getMemberId(header.substring(7)));
        return true;
    }
}
