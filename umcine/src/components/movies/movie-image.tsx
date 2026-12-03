import Image from "next/image";
import { cn } from "../../utils/cn";

interface MovieImageProps {
  url: string | null;
  alt: string;
  className: string;
  // 브라우저가 알맞은 크기의 이미지를 고르도록 화면에서 차지할 너비를 알려 줍니다.
  sizes?: string;
  // 첫 화면에 바로 보이는 이미지(LCP 후보)는 미리 불러오고 지연 로딩하지 않습니다.
  priority?: boolean;
  // poster: 2:3 비율로 자리를 미리 잡음 / backdrop: relative 부모를 가득 채움(fill)
  variant?: "poster" | "backdrop";
}

export function MovieImage({ url, alt, className, sizes = "(min-width: 1280px) 240px, (min-width: 640px) 33vw, 100vw", priority = false, variant = "poster" }: MovieImageProps) {
  if (!url) {
    return <div role="img" aria-label={alt + " 없음"} className={cn("flex items-center justify-center bg-gray-200 text-sm text-gray-500", className)}>이미지 없음</div>;
  }
  const loading = { preload: priority, loading: priority ? "eager" as const : "lazy" as const };
  return variant === "backdrop"
    ? <Image src={url} alt={alt} className={className} sizes={sizes} fill {...loading} />
    : <Image src={url} alt={alt} className={className} sizes={sizes} width={500} height={750} {...loading} />;
}
