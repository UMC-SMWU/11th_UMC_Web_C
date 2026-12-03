import { Suspense } from "react";
import type { Metadata } from "next";
import { MovieDetailPage } from "../../../screens/movies/movie-detail-page";
import { RequestMessage } from "../../../components/movies/request-message";
import { getMovieDetail } from "../../../api/movies/get-movie-detail";

interface MovieDetailRouteProps {
  params: Promise<{ movieId: string }>;
}

// 서버에서 영화 정보를 조회해 페이지마다 다른 제목·설명·공유 이미지를 설정합니다.
export async function generateMetadata({ params }: MovieDetailRouteProps): Promise<Metadata> {
  const { movieId } = await params;
  try {
    const movie = await getMovieDetail(Number(movieId));
    const description = movie.overview || `${movie.title} 상세 정보`;
    return {
      title: movie.title,
      description,
      openGraph: {
        title: movie.title,
        description,
        images: movie.poster_path ? [`https://image.tmdb.org/t/p/w500${movie.poster_path}`] : [],
      },
    };
  } catch {
    return { title: "영화 상세" };
  }
}

export default function Page({ params }: MovieDetailRouteProps) {
  return (
    <Suspense fallback={<main className="flex-1"><RequestMessage message="영화 정보를 불러오는 중이에요." /></main>}>
      <MovieDetailRoute params={params} />
    </Suspense>
  );
}

async function MovieDetailRoute({ params }: MovieDetailRouteProps) {
  const { movieId } = await params;
  return <MovieDetailPage movieId={movieId} />;
}
