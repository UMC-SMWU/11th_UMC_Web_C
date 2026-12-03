package com.umc.movie.config;

import com.umc.movie.annotation.LoginMember;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.examples.Example;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Content;
import io.swagger.v3.oas.models.media.MediaType;
import io.swagger.v3.oas.models.responses.ApiResponse;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springdoc.core.utils.SpringDocUtils;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.LinkedHashMap;
import java.util.Map;

@Configuration
public class SwaggerConfig {

    // 각 API에 @SecurityRequirement(name = "bearerAuth")로 연결할 때 쓰는 이름입니다.
    public static final String BEARER_AUTH = "bearerAuth";

    // 여러 API에서 똑같이 쓰는 실패 응답은 한 번만 등록하고 ref로 가져다 씁니다.
    public static final String UNAUTHORIZED = "#/components/responses/Unauthorized";
    public static final String MEMBER_NOT_FOUND = "#/components/responses/MemberNotFound";

    static {
        // @LoginMember Long memberId는 인증 인터셉터가 토큰에서 꺼내 주입하는 값입니다.
        // 클라이언트가 보내는 파라미터가 아니므로 문서의 요청 파라미터에서 숨깁니다.
        SpringDocUtils.getConfig().addAnnotationsToIgnore(LoginMember.class);
    }

    @Bean
    public OpenAPI movieOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("영화 평점 서비스 API")
                        .description("""
                                UMC 11기 백엔드 워크북에서 만든 회원/평점/즐겨찾기 API 문서입니다.
                                자물쇠가 표시된 API는 POST /auth/login으로 받은 accessToken을 Authorize 버튼에 넣고 호출하세요.
                                공통 응답 형식: { isSuccess, code, message, result }""")
                        .version("v1"))
                // 자물쇠 버튼(Authorize)에 쓸 인증 방식을 등록합니다.
                // 여기서는 "이런 인증 방식이 있다"고 선언만 하고,
                // 실제로 어떤 API에 필요한지는 각 컨트롤러에서 @SecurityRequirement로 지정합니다.
                .components(new Components()
                        .addSecuritySchemes(BEARER_AUTH, new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP) // Authorization 헤더를 사용하는 방식
                                .scheme("bearer")               // "Bearer {토큰}" 형태
                                .bearerFormat("JWT"))           // 문서에 표시할 토큰 종류
                        .addResponses("Unauthorized", failure(
                                "AUTH401_2 토큰 없음 / AUTH401_3 유효하지 않은 토큰 / AUTH401_4 만료된 토큰",
                                Map.of("AUTH401_2", "로그인이 필요한 요청입니다.",
                                        "AUTH401_3", "유효하지 않은 토큰입니다.",
                                        "AUTH401_4", "토큰이 만료되었습니다. 다시 로그인해주세요.")))
                        .addResponses("MemberNotFound", failure(
                                "MEMBER404_1 — 토큰의 회원이 없음(탈퇴 등)",
                                Map.of("MEMBER404_1", "해당 회원을 찾을 수 없습니다."))));
    }

    // { isSuccess:false, code, message, result:null } 형태의 실패 응답 예시를 code별로 만듭니다.
    private static ApiResponse failure(String description, Map<String, String> codeToMessage) {
        MediaType mediaType = new MediaType();
        codeToMessage.forEach((code, message) -> {
            Map<String, Object> body = new LinkedHashMap<>();
            body.put("isSuccess", false);
            body.put("code", code);
            body.put("message", message);
            body.put("result", null);
            mediaType.addExamples(code, new Example().value(body));
        });
        return new ApiResponse().description(description)
                .content(new Content().addMediaType("application/json", mediaType));
    }
}
