"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useMeQuery } from "../../hooks/use-me-query";
import { useAuthStore } from "../../stores/auth-store";
import { useFavoritesQuery } from "../../hooks/use-favorites";
import { movieDetailOptions } from "../../api/movies/movie-query-options";
import { MovieImage } from "../../components/movies/movie-image";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";
export function ProfilePage() {
  const me = useMeQuery();
  // hydration 중에는 Zustand가 초기값(false)을 돌려주므로 서버 HTML과 같은 로딩 화면을 그립니다.
  // (헤더가 먼저 받아 둔 query 캐시 데이터로 바로 그리면 서버 HTML과 달라집니다.)
  const hasHydrated = useAuthStore(state => state.hasHydrated);
  const favorites = useFavoritesQuery();
  if (!hasHydrated || me.isLoading) return <main className="account-main">내 정보를 불러오는 중이에요.</main>;
  if (me.isError || !me.data) return <main className="account-main" role="alert">내 정보를 불러오지 못했어요.</main>;
  const { nickname, email } = me.data;
  return <main className="account-main">
    <div className="account-heading"><h1>내 정보</h1><Link className="small-primary" href="/my/edit">정보 수정</Link></div>
    <section className="profile-summary"><h2>기본 정보</h2><div className="profile-info"><div className="avatar" aria-label="기본 프로필 이미지">●</div><div><p className="field-help">닉네임</p><strong>{nickname}</strong></div><div><p className="field-help">이메일</p><strong>{email}</strong></div></div></section>
    <section><h2 className="mb-4 font-bold">내 즐겨찾기</h2>
      {favorites.isLoading ? <p>즐겨찾기를 불러오는 중이에요.</p>
        : favorites.isError ? <p role="alert">즐겨찾기를 불러오지 못했어요.</p>
        : favorites.data?.length ? <div className="preview-movies">{favorites.data.map((item, index) => <FavoriteMovie key={item.favoriteId} movieId={item.movieId} priority={index < 3} />)}</div>
        : <p className="field-help">아직 즐겨찾기한 영화가 없어요.</p>}
    </section>
  </main>;
}
function FavoriteMovie({ movieId, priority }: { movieId: number; priority: boolean }) {
  const movie = useQuery(movieDetailOptions(movieId));
  const title = movie.data?.title ?? `영화 ${movieId}`;
  return <article><Link href={`/movies/${movieId}`}>
    <MovieImage url={getTmdbPosterUrl(movie.data?.poster_path ?? null)} alt={title + " 포스터"} priority={priority} className="aspect-[2/3] w-full rounded-lg object-cover" />
    <h3>{title}</h3><p>{movie.isLoading ? "영화 정보를 불러오는 중이에요." : movie.isError ? "영화 정보를 불러오지 못했어요." : movie.data?.release_date}</p>
  </Link></article>;
}
