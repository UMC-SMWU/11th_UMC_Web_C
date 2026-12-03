package com.umc.movie;

import com.umc.movie.dto.CreateMovieRecordRequest;
import com.umc.movie.entity.Favorite;
import com.umc.movie.entity.Member;
import com.umc.movie.repository.*;
import com.umc.movie.service.MovieRecordService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest
class MovieRecordRollbackTest {
    @Autowired MemberRepository members;
    @Autowired RatingRepository ratings;
    @MockitoSpyBean FavoriteRepository favorites;
    @Autowired MovieRecordService records;

    @Test void databaseFailureOnSecondInsertRollsBackFirstInsert() {
        String nick = UUID.randomUUID().toString().substring(0, 10);
        Member member = members.saveAndFlush(new Member(nick + "@example.com", "test-only", nick));
        long memberId = member.getMemberId();
        favorites.saveAndFlush(new Favorite(member, 550L));
        // 테스트에서만 사전 검사와 INSERT 사이의 경합을 재현합니다.
        // 실제 DB UNIQUE 제약은 그대로 두어 두 번째 INSERT가 실패하게 합니다.
        doReturn(false).when(favorites).existsByMember_MemberIdAndMovieId(memberId, 550L);
        assertThrows(DataIntegrityViolationException.class,
                () -> records.create(memberId, new CreateMovieRecordRequest(550L, 5, "롤백 확인", true)));
        assertFalse(ratings.existsByMember_MemberIdAndMovieId(memberId, 550L));
        assertEquals(1, favorites.findByMember_MemberIdOrderByFavoriteIdDesc(memberId).size());
        // 테스트 메서드에 @Transactional을 붙이지 않아 서비스 자체의 롤백을 확인합니다.
    }
}
