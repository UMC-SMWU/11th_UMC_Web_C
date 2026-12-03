package com.umc.movie.service;
import com.umc.movie.dto.*;
import com.umc.movie.exception.ApiException;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
@Service @RequiredArgsConstructor
public class AuthService {
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    @Transactional(readOnly=true)
    public LoginResponse login(LoginRequest request) {
        var member=memberRepository.findByEmail(request.email()).orElseThrow(this::wrongCredentials);
        boolean matches;
        try { matches=passwordEncoder.matches(request.password(),member.getPassword()); }
        catch(IllegalArgumentException ex) { matches=false; }
        if(!matches) throw wrongCredentials();
        return new LoginResponse(member.getNickname(),jwtUtil.createAccessToken(member.getMemberId(),member.getEmail()));
    }
    private ApiException wrongCredentials() {
        return new ApiException(HttpStatus.UNAUTHORIZED,"AUTH401_1","이메일 또는 비밀번호가 올바르지 않습니다.");
    }
}
