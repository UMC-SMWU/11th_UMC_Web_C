package com.umc.movie.controller;

import com.umc.movie.annotation.LoginMember;
import com.umc.movie.config.SwaggerConfig;
import com.umc.movie.dto.ApiResponse;
import com.umc.movie.dto.CreateRatingRequest;
import com.umc.movie.dto.RatingResponse;
import com.umc.movie.dto.UpdateRatingRequest;
import com.umc.movie.service.RatingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "평점", description = "영화 평점 API — 유저별 평점 조회는 공개, 등록/수정/삭제는 토큰 필요")
public class RatingController {

    private final RatingService ratingService;

    private static final String RATING_EXAMPLE = """
            { "ratingId": 1, "movieId": 550, "score": 5, "comment": "다시 봐도 명작", "createdAt": "2026-11-26T12:00:00", "updatedAt": "2026-11-26T12:00:00" }""";

    @Operation(summary = "유저별 평점 조회",
            description = """
                    토큰 없이 호출하는 공개 API입니다. 회원이 남긴 평점을 최신순으로 반환합니다.
                    page/size를 모두 생략하면 전체를 반환합니다. 평점이 없으면 빈 배열 [] (200)이고,
                    회원이 없을 때만 404입니다. (공통 응답 형식으로 감싸지 않고 배열을 그대로 반환합니다.)""")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "조회 성공",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = "[" + RATING_EXAMPLE + "]"))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "COMMON4001 — page < 0, size가 1~100이 아님",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            { "isSuccess": false, "code": "COMMON4001", "message": "100 이하여야 합니다", "result": null }
                            """))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", ref = SwaggerConfig.MEMBER_NOT_FOUND)
    })
    @GetMapping("/members/{memberId}/ratings")
    public List<RatingResponse> getMemberRatings(
            @Parameter(description = "평점을 조회할 회원 ID", example = "1") @PathVariable @Positive Long memberId,
            @Parameter(description = "0부터 시작하는 페이지 번호 (선택)", example = "0") @RequestParam(required = false) @Min(0) Integer page,
            @Parameter(description = "페이지 크기 1~100 (선택, page만 주면 10)", example = "10") @RequestParam(required = false) @Min(1) @Max(100) Integer size) {
        return ratingService.getRatingsByMember(memberId, page, size);
    }

    @Operation(summary = "평점 등록",
            description = "**토큰 필요.** 토큰의 주인인 회원이 영화 하나에 평점(1~5)과 감상을 남깁니다. 같은 영화에는 한 번만 남길 수 있습니다.")
    @SecurityRequirement(name = SwaggerConfig.BEARER_AUTH)
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "201", description = "등록 성공",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            { "isSuccess": true, "code": "COMMON201", "message": "평점 등록에 성공했습니다.", "result": """ + RATING_EXAMPLE + " }"))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "COMMON4001 — 별점 1~5 위반, 감상 500자 초과 / COMMON4002 — 정의되지 않은 필드(memberId 등)",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            { "isSuccess": false, "code": "COMMON4001", "message": "별점은 5점 이하여야 합니다.", "result": null }
                            """))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", ref = SwaggerConfig.UNAUTHORIZED),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", ref = SwaggerConfig.MEMBER_NOT_FOUND),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "RATING409_1 — 이미 평점을 남긴 영화",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            { "isSuccess": false, "code": "RATING409_1", "message": "이미 이 영화에 평점을 남기셨습니다.", "result": null }
                            """)))
    })
    @PostMapping("/ratings")
    public ResponseEntity<ApiResponse<RatingResponse>> create(@LoginMember Long memberId,
                                                              @Valid @RequestBody CreateRatingRequest request) {
        return ResponseEntity.status(201)
                .body(ApiResponse.created("평점 등록에 성공했습니다.", ratingService.create(memberId, request)));
    }

    @Operation(summary = "평점 수정",
            description = "**토큰 필요.** 본인이 남긴 평점의 별점과 감상을 바꿉니다.")
    @SecurityRequirement(name = SwaggerConfig.BEARER_AUTH)
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "수정 성공",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            { "isSuccess": true, "code": "COMMON200", "message": "평점 수정에 성공했습니다.", "result": """ + RATING_EXAMPLE + " }"))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "COMMON4001 — 별점 1~5 위반, 감상 500자 초과",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            { "isSuccess": false, "code": "COMMON4001", "message": "별점을 입력해주세요.", "result": null }
                            """))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", ref = SwaggerConfig.UNAUTHORIZED),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403", description = "RATING403_1 — 다른 회원의 평점",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            { "isSuccess": false, "code": "RATING403_1", "message": "본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.", "result": null }
                            """))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "RATING404_1 — 없는 평점",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            { "isSuccess": false, "code": "RATING404_1", "message": "해당 평점을 찾을 수 없습니다.", "result": null }
                            """)))
    })
    @PatchMapping("/ratings/{ratingId}")
    public ApiResponse<RatingResponse> update(@LoginMember Long memberId,
                                              @Parameter(description = "수정할 평점 ID", example = "1") @PathVariable @Positive Long ratingId,
                                              @Valid @RequestBody UpdateRatingRequest request) {
        return ApiResponse.ok("평점 수정에 성공했습니다.", ratingService.update(memberId, ratingId, request));
    }

    @Operation(summary = "평점 삭제",
            description = "**토큰 필요.** 본인이 남긴 평점을 삭제합니다. 7주차부터 204가 아니라 200과 공통 응답을 돌려줍니다.")
    @SecurityRequirement(name = SwaggerConfig.BEARER_AUTH)
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "삭제 성공",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            { "isSuccess": true, "code": "COMMON200", "message": "평점 삭제에 성공했습니다.", "result": null }
                            """))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", ref = SwaggerConfig.UNAUTHORIZED),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403", description = "RATING403_1 — 다른 회원의 평점",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            { "isSuccess": false, "code": "RATING403_1", "message": "본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.", "result": null }
                            """))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "RATING404_1 — 없는 평점",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            { "isSuccess": false, "code": "RATING404_1", "message": "해당 평점을 찾을 수 없습니다.", "result": null }
                            """)))
    })
    @DeleteMapping("/ratings/{ratingId}")
    public ApiResponse<Void> delete(@LoginMember Long memberId,
                                    @Parameter(description = "삭제할 평점 ID", example = "1") @PathVariable @Positive Long ratingId) {
        ratingService.delete(memberId, ratingId);
        return ApiResponse.ok("평점 삭제에 성공했습니다.", null);
    }
}
