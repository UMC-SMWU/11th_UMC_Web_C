package com.umc.movie.controller;

import com.umc.movie.annotation.LoginMember;
import com.umc.movie.config.SwaggerConfig;
import com.umc.movie.dto.ApiResponse;
import com.umc.movie.dto.CreateMovieRecordRequest;
import com.umc.movie.dto.MovieRecordResponse;
import com.umc.movie.service.MovieRecordService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@Tag(name = "영화 기록", description = "평점과 즐겨찾기를 한 번에 저장하는 API (토큰 필요)")
@SecurityRequirement(name = SwaggerConfig.BEARER_AUTH)
public class MovieRecordController {

    private final MovieRecordService movieRecordService;

    @Operation(summary = "평점과 즐겨찾기를 하나의 트랜잭션으로 저장",
            description = """
                    평점을 저장하고, addToFavorites=true이면 즐겨찾기까지 저장합니다.
                    둘 중 하나라도 실패하면 둘 다 저장되지 않습니다. addToFavorites=false이면 favorite는 null입니다.""")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "201", description = "저장 성공",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            {
                              "isSuccess": true,
                              "code": "COMMON201",
                              "message": "영화 기록을 저장했습니다.",
                              "result": {
                                "rating": { "ratingId": 1, "movieId": 238, "score": 5, "comment": "다시 보고 싶은 영화", "createdAt": "2026-11-26T12:00:00", "updatedAt": "2026-11-26T12:00:00" },
                                "favorite": { "favoriteId": 2, "movieId": 238, "createdAt": "2026-11-26T12:00:00" }
                              }
                            }
                            """))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "COMMON4001 — 입력 규칙 위반 (addToFavorites 누락 등)",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            { "isSuccess": false, "code": "COMMON4001", "message": "즐겨찾기 추가 여부는 필수입니다.", "result": null }
                            """))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", ref = SwaggerConfig.UNAUTHORIZED),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", ref = SwaggerConfig.MEMBER_NOT_FOUND),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "RATING409_1 — 이미 평점을 남긴 영화 / FAVORITE409_1 — 이미 즐겨찾기한 영화 (평점도 저장되지 않음)",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            { "isSuccess": false, "code": "FAVORITE409_1", "message": "이미 이 영화를 즐겨찾기하셨습니다.", "result": null }
                            """)))
    })
    @PostMapping("/movie-records")
    public ResponseEntity<ApiResponse<MovieRecordResponse>> create(
            @LoginMember Long memberId,
            @RequestBody @Valid CreateMovieRecordRequest request
    ) {
        MovieRecordResponse response = movieRecordService.create(memberId, request);
        return ResponseEntity.status(201)
                .body(ApiResponse.created("영화 기록을 저장했습니다.", response));
    }
}
