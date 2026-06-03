import type { Recommendation } from "@/types";

interface RecommendCardProps {
  recommendation: Recommendation;
  referenceTitle?: string; // 참고 트렌딩 영상의 제목 (page에서 videoId로 조회)
}

// ③C 다음 콘텐츠 추천 (처방): 제목안·유형·한 줄 이유·참고 영상.
// 사용자의 최종 목적이라 가장 눈에 띄게 강조한다.
export default function RecommendCard({
  recommendation,
  referenceTitle,
}: RecommendCardProps) {
  const { title, type, reason, referenceVideoId } = recommendation;

  return (
    <div className="rounded-xl border-2 border-red-100 bg-white p-6 shadow-sm transition hover:border-red-200 hover:shadow-md">
      <span className="inline-block rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
        {type}
      </span>
      <h3 className="mt-3 text-lg font-bold text-neutral-900">{title}</h3>
      <p className="mt-2 text-neutral-600">{reason}</p>

      {referenceVideoId && (
        <a
          href={`https://youtube.com/watch?v=${referenceVideoId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-700"
        >
          참고 영상
          {referenceTitle ? `: ${referenceTitle}` : ""} ↗
        </a>
      )}
    </div>
  );
}
