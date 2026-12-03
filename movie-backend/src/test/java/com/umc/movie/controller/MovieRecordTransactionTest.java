package com.umc.movie.controller;

import com.umc.movie.entity.Favorite;
import com.umc.movie.entity.Member;
import com.umc.movie.repository.FavoriteRepository;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.repository.RatingRepository;
import com.umc.movie.util.JwtUtil;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// 주의: 이 클래스에는 @Transactional을 붙이지 않습니다.
// 테스트 전체를 트랜잭션으로 감싸면 서비스가 그 트랜잭션에 합류해서,
// 서비스 자체의 @Transactional이 평점을 되돌리는지 확인할 수 없기 때문입니다.
// 대신 @AfterEach에서 직접 데이터를 지웁니다.
@SpringBootTest
@AutoConfigureMockMvc
class MovieRecordTransactionTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private RatingRepository ratingRepository;

    @Autowired
    private FavoriteRepository favoriteRepository;

    @Autowired
    private JwtUtil jwtUtil;

    private Member member;
    private String authorizationHeader;

    @BeforeEach
    void setUp() {
        String nickname = UUID.randomUUID().toString().substring(0, 10);
        member = memberRepository.save(Member.builder()
                .email(nickname + "@umc.com")
                .password("$2a$10$abcdefghijklmnopqrstuv")
                .nickname(nickname)
                .build());
        authorizationHeader = "Bearer " + jwtUtil.createAccessToken(member.getMemberId(), member.getEmail());
    }

    @AfterEach
    void tearDown() {
        Long memberId = member.getMemberId();
        ratingRepository.deleteAll(ratingRepository.findByMember_MemberIdOrderByRatingIdDesc(memberId));
        favoriteRepository.deleteAll(favoriteRepository.findByMember_MemberIdOrderByFavoriteIdDesc(memberId));
        memberRepository.deleteById(memberId);
    }

    @Test
    @DisplayName("이미 즐겨찾기한 영화를 addToFavorites=true로 기록하면 409 FAVORITE409_1로 실패하고, 먼저 저장한 평점도 남지 않는다")
    void movieRecordRollsBackRatingWhenFavoriteFails() throws Exception {
        // given: 영화 238을 이미 즐겨찾기한 회원, 아직 평점은 없음
        favoriteRepository.save(Favorite.builder().member(member).movieId(238L).build());
        long ratingCountBefore = ratingRepository.count();

        // when: 평점 + 즐겨찾기를 한 번에 저장하려 하면
        mockMvc.perform(post("/movie-records")
                        .header(HttpHeaders.AUTHORIZATION, authorizationHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "movieId": 238, "score": 5, "comment": "되돌려져야 하는 평점", "addToFavorites": true }
                                """))
                // then 1: 즐겨찾기 단계에서 실패하고
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("FAVORITE409_1"));

        // then 2: "예외가 났다"에서 멈추지 않고, 앞에서 저장했던 평점이 되돌려졌는지까지 확인한다
        assertThat(ratingRepository.count()).isEqualTo(ratingCountBefore);
        assertThat(ratingRepository.existsByMember_MemberIdAndMovieId(member.getMemberId(), 238L)).isFalse();
        assertThat(favoriteRepository.findByMember_MemberIdOrderByFavoriteIdDesc(member.getMemberId())).hasSize(1);
    }
}
