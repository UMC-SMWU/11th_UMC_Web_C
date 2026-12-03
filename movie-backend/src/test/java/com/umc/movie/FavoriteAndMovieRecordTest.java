package com.umc.movie;

import com.fasterxml.jackson.databind.*;
import com.umc.movie.repository.FavoriteRepository;
import com.umc.movie.repository.RatingRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import java.util.*;
import java.util.concurrent.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest @AutoConfigureMockMvc
class FavoriteAndMovieRecordTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired FavoriteRepository favorites;
    @Autowired RatingRepository ratings;
    record User(long id, String token) { }
    ResultActions send(MockHttpServletRequestBuilder request, Object body, String token) throws Exception {
        if (token != null) request.header("Authorization", "Bearer " + token);
        if (body != null) request.contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(body));
        return mvc.perform(request);
    }
    JsonNode json(ResultActions result) throws Exception {
        return mapper.readTree(result.andReturn().getResponse().getContentAsString());
    }
    User user() throws Exception {
        String nick = UUID.randomUUID().toString().substring(0, 10), email = nick + "@example.com";
        long id = json(send(post("/members"), Map.of("email", email, "nickname", nick, "password", "Umc!1234"), null)
                .andExpect(status().isCreated())).path("result").path("memberId").asLong();
        String token = json(send(post("/auth/login"), Map.of("email", email, "password", "Umc!1234"), null)
                .andExpect(status().isOk())).path("result").path("accessToken").asText();
        return new User(id, token);
    }
    @Test void favoriteLifecycleOrderAndOwnership() throws Exception {
        User a = user(), b = user();
        send(get("/favorites"), null, a.token()).andExpect(status().isOk()).andExpect(jsonPath("$.result").isEmpty());
        send(get("/favorites/550"), null, a.token()).andExpect(status().isOk()).andExpect(jsonPath("$.result.isFavorite").value(false));
        send(post("/favorites"), Map.of("movieId", 550), a.token()).andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value("COMMON201")).andExpect(jsonPath("$.result.createdAt").isNotEmpty());
        send(post("/favorites"), Map.of("movieId", 550), a.token()).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("FAVORITE409_1"));
        send(post("/favorites"), Map.of("movieId", 238), a.token()).andExpect(status().isCreated());
        send(get("/favorites"), null, a.token()).andExpect(jsonPath("$.result[0].movieId").value(238))
                .andExpect(jsonPath("$.result[1].movieId").value(550)).andExpect(jsonPath("$.result[0].member").doesNotExist());
        send(get("/favorites/550"), null, a.token()).andExpect(jsonPath("$.result.isFavorite").value(true));
        send(get("/favorites").param("memberId", Long.toString(a.id())), null, b.token()).andExpect(jsonPath("$.result").isEmpty());
        send(delete("/favorites/550"), null, b.token()).andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("FAVORITE404_1"));
        // 같은 영화라도 회원이 다르면 허용됩니다.
        send(post("/favorites"), Map.of("movieId", 550), b.token()).andExpect(status().isCreated());
        send(delete("/favorites/550"), null, a.token()).andExpect(status().isOk()).andExpect(jsonPath("$.code").value("COMMON200")).andExpect(jsonPath("$.result").isEmpty());
        send(get("/favorites/550"), null, a.token()).andExpect(jsonPath("$.result.isFavorite").value(false));
        send(get("/favorites/550"), null, b.token()).andExpect(jsonPath("$.result.isFavorite").value(true));
        send(delete("/favorites/550"), null, a.token()).andExpect(status().isNotFound());
    }
    @Test void allFiveEndpointsRequireAuthentication() throws Exception {
        for (var request : List.of(post("/favorites"), get("/favorites"), get("/favorites/550"), delete("/favorites/550"), post("/movie-records")))
            send(request, null, null).andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("AUTH401_2"));
        send(get("/favorites"), null, "invalid-token").andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("AUTH401_3"));
    }
    @Test void favoriteValidationAndForbiddenMemberBody() throws Exception {
        User a = user();
        for (Object body : List.of(Map.of(), Map.of("movieId", 0), Map.of("movieId", -1), Map.of("movieId", 1.5), Map.of("movieId", 550, "memberId", a.id())))
            send(post("/favorites"), body, a.token()).andExpect(status().isBadRequest());
        send(get("/favorites/0"), null, a.token()).andExpect(status().isBadRequest());
        send(delete("/favorites/-1"), null, a.token()).andExpect(status().isBadRequest());
    }
    @Test void movieRecordCommitsBothOrRatingOnlyAndRejectsDuplicates() throws Exception {
        User a = user();
        var both = Map.of("movieId", 238, "score", 5, "comment", "함께 저장", "addToFavorites", true);
        send(post("/movie-records"), both, a.token()).andExpect(status().isCreated())
                .andExpect(jsonPath("$.result.rating.movieId").value(238)).andExpect(jsonPath("$.result.favorite.movieId").value(238));
        assertTrue(ratings.existsByMember_MemberIdAndMovieId(a.id(), 238L));
        assertTrue(favorites.existsByMember_MemberIdAndMovieId(a.id(), 238L));
        send(post("/movie-records"), both, a.token()).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("RATING409_1"));
        assertEquals(1, ratings.findByMember_MemberIdOrderByRatingIdDesc(a.id()).size());
        assertEquals(1, favorites.findByMember_MemberIdOrderByFavoriteIdDesc(a.id()).size());
        send(post("/movie-records"), Map.of("movieId", 550, "score", 1, "addToFavorites", false), a.token())
                .andExpect(status().isCreated()).andExpect(jsonPath("$.result.favorite").isEmpty());
        assertFalse(favorites.existsByMember_MemberIdAndMovieId(a.id(), 550L));
        send(post("/favorites"), Map.of("movieId", 155), a.token()).andExpect(status().isCreated());
        send(post("/movie-records"), Map.of("movieId", 155, "score", 4, "addToFavorites", true), a.token())
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("FAVORITE409_1"));
        assertFalse(ratings.existsByMember_MemberIdAndMovieId(a.id(), 155L));
        // 즐겨찾기가 이미 있어도 false이면 평점만 저장할 수 있습니다.
        send(post("/movie-records"), Map.of("movieId", 155, "score", 4, "addToFavorites", false), a.token()).andExpect(status().isCreated());
    }
    @Test void movieRecordValidationLeavesNoRows() throws Exception {
        User a = user();
        for (Object body : List.of(Map.of("movieId", 0, "score", 5, "addToFavorites", true),
                Map.of("movieId", 550, "score", 0, "addToFavorites", true), Map.of("movieId", 550, "score", 6, "addToFavorites", true),
                Map.of("movieId", 550, "score", 2.5, "addToFavorites", true), Map.of("movieId", 550, "score", 5),
                Map.of("movieId", 550, "score", 5, "addToFavorites", true, "comment", "가".repeat(501)),
                Map.of("movieId", 550, "score", 5, "addToFavorites", true, "memberId", a.id())))
            send(post("/movie-records"), body, a.token()).andExpect(status().isBadRequest());
        assertTrue(ratings.findByMember_MemberIdOrderByRatingIdDesc(a.id()).isEmpty());
        assertTrue(favorites.findByMember_MemberIdOrderByFavoriteIdDesc(a.id()).isEmpty());
    }
    @Test void concurrentFavoritesKeepSingleRow() throws Exception {
        User a = user();
        try (var pool = Executors.newFixedThreadPool(2)) {
            var start = new CountDownLatch(1);
            Callable<Integer> task = () -> { start.await(); return send(post("/favorites"), Map.of("movieId", 550), a.token()).andReturn().getResponse().getStatus(); };
            var one = pool.submit(task); var two = pool.submit(task); start.countDown();
            var statuses = new ArrayList<>(List.of(one.get(15, TimeUnit.SECONDS), two.get(15, TimeUnit.SECONDS)));
            Collections.sort(statuses); assertEquals(List.of(201, 409), statuses);
        }
        assertEquals(1, favorites.findByMember_MemberIdOrderByFavoriteIdDesc(a.id()).size());
    }
    @Test void openApiDocumentsSecurityExamplesAndDoesNotExposeInjectedMemberId() throws Exception {
        var doc = json(send(get("/v3/api-docs"), null, null).andExpect(status().isOk()));
        assertTrue(doc.path("paths").has("/favorites"));
        assertTrue(doc.path("paths").has("/movie-records"));
        assertTrue(doc.at("/paths/~1favorites/post/security/0").has("bearerAuth"));
        assertTrue(doc.at("/paths/~1auth~1login/post/security").isEmpty());
        assertEquals("FAVORITE409_1", doc.at("/paths/~1favorites/post/responses/409/content/application~1json/example/code").asText());
        for (var parameter : doc.at("/paths/~1favorites/post/parameters")) assertNotEquals("memberId", parameter.path("name").asText());
        send(get("/swagger-ui/index.html"), null, null).andExpect(status().isOk());
        send(post("/favorites"), Map.of("movieId", 550), null).andExpect(status().isUnauthorized());
    }
}
