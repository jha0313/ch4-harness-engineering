const STEPS = ["채널 수집", "트렌딩 탐색", "추천 생성"];

// ② 로딩 단계 표시. 단일 fetch라 실제 진행률은 알 수 없어, 세 단계를 순차 흐름으로 보여준다.
export default function LoadingState() {
  return (
    <div className="flex flex-col items-center gap-6 py-16">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-200 border-t-red-600" />
      <div className="flex items-center gap-2 text-sm text-neutral-500">
        {STEPS.map((step, i) => (
          <div key={step} className="flex items-center gap-2">
            <span className="animate-pulse">{step}</span>
            {i < STEPS.length - 1 && <span className="text-neutral-300">→</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
