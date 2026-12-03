package com.umc.movie;
import com.umc.movie.entity.*;
import com.umc.movie.repository.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@SpringBootTest @AutoConfigureMockMvc @Transactional
class MovieApiTest {
    @Autowired MockMvc mvc;
    @Autowired MemberRepository members;
    @Autowired RatingRepository ratings;
    Long id;
    @BeforeEach void seed() {
        Member member=members.saveAndFlush(new Member("test@umc.com","dummy","테스트"));
        id=member.getMemberId();
        ratings.saveAndFlush(new Rating(member,550L,5,"첫 평점"));
        ratings.saveAndFlush(new Rating(member,155L,4,"두 번째"));
    }
    @Test void availability() throws Exception {
        mvc.perform(get("/members/nickname/테스트")).andExpect(status().isOk()).andExpect(jsonPath("$.available").value(false));
        mvc.perform(get("/members/nickname/새로운회원")).andExpect(status().isOk()).andExpect(jsonPath("$.available").value(true));
        mvc.perform(get("/members/email/test@umc.com")).andExpect(jsonPath("$.available").value(false));
        mvc.perform(get("/members/email/new@umc.com")).andExpect(jsonPath("$.available").value(true));
    }
    @Test void invalidInput() throws Exception {
        mvc.perform(get("/members/nickname/가")).andExpect(status().isBadRequest());
        mvc.perform(get("/members/nickname/1234567890123")).andExpect(status().isBadRequest());
        mvc.perform(get("/members/email/not-an-email")).andExpect(status().isBadRequest());
        mvc.perform(get("/members/0/ratings")).andExpect(status().isBadRequest());
    }
    @Test void newestFirstAndDto() throws Exception {
        mvc.perform(get("/members/"+id+"/ratings")).andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(2)).andExpect(jsonPath("$[0].movieId").value(155))
            .andExpect(jsonPath("$[0].createdAt").exists()).andExpect(jsonPath("$[0].password").doesNotExist())
            .andExpect(jsonPath("$[0].member").doesNotExist());
    }
    @Test void emptyAndMissingMemberAreDifferent() throws Exception {
        Long empty=members.saveAndFlush(new Member("empty@umc.com","dummy","빈회원")).getMemberId();
        mvc.perform(get("/members/"+empty+"/ratings")).andExpect(status().isOk()).andExpect(content().json("[]"));
        mvc.perform(get("/members/999999999/ratings")).andExpect(status().isNotFound());
    }
    @Test void pagination() throws Exception {
        mvc.perform(get("/members/"+id+"/ratings?page=1&size=1")).andExpect(jsonPath("$.length()").value(1)).andExpect(jsonPath("$[0].movieId").value(550));
        mvc.perform(get("/members/"+id+"/ratings?page=5&size=1")).andExpect(content().json("[]"));
        mvc.perform(get("/members/"+id+"/ratings?page=-1")).andExpect(status().isBadRequest());
        mvc.perform(get("/members/"+id+"/ratings?size=0")).andExpect(status().isBadRequest());
        mvc.perform(get("/members/"+id+"/ratings?size=101")).andExpect(status().isBadRequest());
    }
    @Test void cors() throws Exception {
        mvc.perform(get("/members/nickname/테스트").header("Origin","http://localhost:5173"))
            .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin","http://localhost:5173"));
        mvc.perform(get("/members/nickname/테스트").header("Origin","http://localhost:5174"))
            .andExpect(status().isForbidden()).andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
        mvc.perform(options("/members/nickname/테스트").header("Origin","http://localhost:5173").header("Access-Control-Request-Method","GET"))
            .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin","http://localhost:5173"));
    }
}
