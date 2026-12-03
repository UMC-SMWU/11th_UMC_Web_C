package com.umc.movie.util;
import com.umc.movie.exception.ApiException;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

@Component
public class JwtUtil {
    private final SecretKey key;
    private final long expirationSeconds;
    public JwtUtil(@Value("${jwt.secret}") String secret,
                   @Value("${jwt.access-expiration}") long expirationSeconds) {
        if (expirationSeconds <= 0) throw new IllegalArgumentException("JWT_ACCESS_EXPIRATION은 양수여야 합니다.");
        this.key=Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationSeconds=expirationSeconds;
    }
    public String createAccessToken(Long memberId,String email) {
        Instant now=Instant.now();
        return Jwts.builder().subject(memberId.toString()).claim("email",email)
            .issuedAt(Date.from(now)).expiration(Date.from(now.plusSeconds(expirationSeconds)))
            .signWith(key,Jwts.SIG.HS256).compact();
    }
    public Long getMemberId(String token) {
        try {
            // 같은 로컬 서버가 발급·검증하므로 60초 만료 실습에서는 여유 시간을 두지 않습니다.
            Claims claims=Jwts.parser().verifyWith(key).clockSkewSeconds(0).build()
                .parseSignedClaims(token).getPayload();
            if (claims.getExpiration()==null) throw new IllegalArgumentException("missing exp");
            Long id=Long.valueOf(claims.getSubject());
            if(id<=0) throw new IllegalArgumentException("invalid memberId");
            return id;
        } catch(ExpiredJwtException ex) {
            throw new ApiException(HttpStatus.UNAUTHORIZED,"AUTH401_4","토큰이 만료되었습니다. 다시 로그인해주세요.");
        } catch(JwtException | IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.UNAUTHORIZED,"AUTH401_3","유효하지 않은 토큰입니다.");
        }
    }
}
