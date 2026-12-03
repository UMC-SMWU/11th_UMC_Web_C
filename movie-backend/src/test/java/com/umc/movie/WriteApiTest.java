package com.umc.movie;
import com.fasterxml.jackson.databind.*;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.*;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@SpringBootTest @AutoConfigureMockMvc
class WriteApiTest {
 @Autowired MockMvc mvc;
 @Autowired ObjectMapper mapper;
 @Value("${jwt.secret}") String secret;
 record User(long id,String email,String nick,String token) {}
 ResultActions send(MockHttpServletRequestBuilder req,Object body,String token) throws Exception {
  if(token!=null) req.header("Authorization","Bearer "+token);
  if(body!=null) req.contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(body));
  return mvc.perform(req);
 }
 JsonNode result(ResultActions r) throws Exception {
  return mapper.readTree(r.andReturn().getResponse().getContentAsString()).path("result");
 }
 User user() throws Exception {
  String nick=UUID.randomUUID().toString().substring(0,8),email=nick+"@example.com";
  long id=result(send(post("/members"),Map.of("email",email,"nickname",nick,"password","Umc!1234"),null)
   .andExpect(status().isCreated()).andExpect(jsonPath("$.result.password").doesNotExist())).path("memberId").asLong();
  String token=result(send(post("/auth/login"),Map.of("email",email,"password","Umc!1234"),null)
   .andExpect(status().isOk()).andExpect(jsonPath("$.result.nickname").value(nick))).path("accessToken").asText();
  return new User(id,email,nick,token);
 }
 @Test void myInfoAndNicknameValidation() throws Exception {
  User a=user(),b=user();
  send(get("/members/me"),null,a.token()).andExpect(status().isOk()).andExpect(jsonPath("$.result.email").value(a.email()))
   .andExpect(jsonPath("$.result.createdAt").exists()).andExpect(jsonPath("$.result.password").doesNotExist());
  send(patch("/members/me"),Map.of("nickname",a.nick()),a.token()).andExpect(status().isOk());
  send(patch("/members/me"),Map.of("nickname",b.nick()),a.token()).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("MEMBER409_1"));
  send(patch("/members/me"),Map.of("nickname","가"),a.token()).andExpect(status().isBadRequest());
  send(patch("/members/me"),Map.of("nickname",a.nick()+"수정"),a.token()).andExpect(status().isOk());
  send(get("/members/me"),null,a.token()).andExpect(jsonPath("$.result.nickname").value(a.nick()+"수정"));
 }
 @Test void wrongLoginAndInvalidDto() throws Exception {
  User a=user();
  for(String email:List.of(a.email(),"missing-"+a.email()))
   send(post("/auth/login"),Map.of("email",email,"password","wrong"),null).andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("AUTH401_1"));
  send(post("/auth/login"),Map.of("email","bad","password",""),null).andExpect(status().isBadRequest());
 }
 @Test void mandatoryScenarioAndOwnership() throws Exception {
  User a=user(),b=user(); var body=Map.of("movieId",155,"score",5,"comment","등록");
  long id=result(send(post("/ratings"),body,a.token()).andExpect(status().isCreated())).path("ratingId").asLong();
  assertTrue(id>0);
  send(post("/ratings"),body,a.token()).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("RATING409_1"));
  send(patch("/ratings/"+id),Map.of("score",4,"comment","수정"),a.token()).andExpect(status().isOk()).andExpect(jsonPath("$.result.score").value(4));
  send(patch("/ratings/"+id),Map.of("score",1),b.token()).andExpect(status().isForbidden()).andExpect(jsonPath("$.code").value("RATING403_1"));
  send(delete("/ratings/"+id),null,b.token()).andExpect(status().isForbidden());
  send(post("/ratings"),body,null).andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("AUTH401_2"));
  send(delete("/ratings/999999999"),null,a.token()).andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("RATING404_1"));
  send(get("/members/"+a.id()+"/ratings"),null,null).andExpect(status().isOk()).andExpect(jsonPath("$[0].score").value(4));
  send(delete("/ratings/"+id),null,a.token()).andExpect(status().isOk()).andExpect(jsonPath("$.result").isEmpty());
  send(delete("/ratings/"+id),null,a.token()).andExpect(status().isNotFound());
 }
 @Test void tokensAreVerified() throws Exception {
  User a=user();
  send(get("/members/me"),null,null).andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("AUTH401_2"));
  String[] parts=a.token().split("\\.");
  String sig=(parts[2].startsWith("A")?"B":"A")+parts[2].substring(1);
  for(String bad:List.of("not-a-jwt",parts[0]+"."+parts[1]+"."+sig))
   send(get("/members/me"),null,bad).andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("AUTH401_3"));
  var key=Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
  String expired=Jwts.builder().subject(Long.toString(a.id())).expiration(Date.from(Instant.now().minusSeconds(1))).signWith(key,Jwts.SIG.HS256).compact();
  send(get("/members/me"),null,expired).andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("AUTH401_4"));
  String missing=Jwts.builder().subject("999999999").expiration(Date.from(Instant.now().plusSeconds(60))).signWith(key,Jwts.SIG.HS256).compact();
  send(get("/members/me"),null,missing).andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("MEMBER404_1"));
 }
 @Test void validationAndOldRoutes() throws Exception {
  User a=user();
  for(Object body:List.of(Map.of("movieId",155,"score",0),Map.of("movieId",155,"score",6),Map.of("movieId",155,"score",2.5),
   Map.of("movieId",0,"score",4),Map.of("movieId",155),Map.of("movieId",155,"score",4,"memberId",a.id()),Map.of("movieId",155,"score",4,"comment","가".repeat(501))))
   send(post("/ratings"),body,a.token()).andExpect(status().isBadRequest());
  send(post("/members/"+a.id()+"/ratings"),Map.of("movieId",155,"score",4),a.token()).andExpect(status().isMethodNotAllowed());
  send(options("/ratings").header("Origin","http://localhost:5173").header("Access-Control-Request-Method","POST").header("Access-Control-Request-Headers","authorization,content-type"),null,null)
   .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin","http://localhost:5173"));
 }
}
