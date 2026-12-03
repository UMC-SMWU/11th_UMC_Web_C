package com.umc.movie.service;

import com.umc.movie.dto.CreateRatingRequest;
import com.umc.movie.dto.UpdateRatingRequest;
import com.umc.movie.entity.Member;
import com.umc.movie.entity.Rating;
import com.umc.movie.exception.ApiException;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.repository.RatingRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class RatingServiceTest {

    @Mock
    private RatingRepository ratingRepository; // 진짜 DB 대신 들어가는 가짜 Repository

    @Mock
    private MemberRepository memberRepository;

    @InjectMocks
    private RatingService ratingService;

    // 엔티티 ID는 DB가 만들어 주는 값이라 builder로 넣을 수 없어서, 테스트에서만 직접 채웁니다.
    private static Member memberWithId(long memberId, String nickname) {
        Member member = Member.builder()
                .email(nickname + "@umc.com")
                .password("암호화된비밀번호")
                .nickname(nickname)
                .build();
        ReflectionTestUtils.setField(member, "memberId", memberId);
        return member;
    }

    @Test
    @DisplayName("같은 영화에 평점을 이미 남겼다면 RATING409_1(409) 예외를 던지고 저장하지 않는다")
    void createRatingWhenDuplicated() {
        // given: 회원 1이 영화 550에 이미 평점을 남겨 둔 상황
        given(memberRepository.findById(1L)).willReturn(Optional.of(memberWithId(1L, "영화조아")));
        given(ratingRepository.existsByMember_MemberIdAndMovieId(1L, 550L)).willReturn(true);

        // when & then: 같은 영화에 다시 등록하면 409 예외가 나고, 저장은 시도하지 않는다
        assertThatThrownBy(() -> ratingService.create(1L, new CreateRatingRequest(550L, 5, "또 남기기")))
                .isInstanceOf(ApiException.class)
                .hasMessage("이미 이 영화에 평점을 남기셨습니다.")
                .satisfies(ex -> {
                    assertThat(((ApiException) ex).getCode()).isEqualTo("RATING409_1");
                    assertThat(((ApiException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT);
                });

        verify(ratingRepository, never()).saveAndFlush(any(Rating.class));
    }

    @Test
    @DisplayName("다른 회원의 평점을 수정하려 하면 RATING403_1(403) 예외를 던지고 평점은 바뀌지 않는다")
    void updateOthersRating() {
        // given: 평점 10번은 회원 2(작성자)의 것이고, 회원 1이 수정을 시도하는 상황
        Member writer = memberWithId(2L, "작성자");
        Rating othersRating = Rating.builder().member(writer).movieId(550L).score(3).comment("원래 감상").build();
        given(ratingRepository.findById(10L)).willReturn(Optional.of(othersRating));

        // when & then: 403 예외가 나고
        assertThatThrownBy(() -> ratingService.update(1L, 10L, new UpdateRatingRequest(1, "남의 평점 바꾸기")))
                .isInstanceOf(ApiException.class)
                .hasMessage("본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.")
                .satisfies(ex -> {
                    assertThat(((ApiException) ex).getCode()).isEqualTo("RATING403_1");
                    assertThat(((ApiException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN);
                });

        // 평점 내용은 그대로이고, 저장도 호출되지 않는다
        assertThat(othersRating.getScore()).isEqualTo(3);
        assertThat(othersRating.getComment()).isEqualTo("원래 감상");
        verify(ratingRepository, never()).saveAndFlush(any(Rating.class));
    }
}
