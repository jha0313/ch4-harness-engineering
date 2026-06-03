import type { ChannelAnalysis as ChannelAnalysisType } from "@/types";

interface ChannelAnalysisProps {
  analysis: ChannelAnalysisType;
}

// ③A 내 채널 분석 (거울): 주제·정체성·잘 된 패턴.
export default function ChannelAnalysis({ analysis }: ChannelAnalysisProps) {
  return (
    <section>
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutral-400">
        내 채널 분석
      </h2>
      <div className="rounded-xl border border-neutral-200 p-6">
        <h3 className="text-xl font-bold text-neutral-900">
          {analysis.channelTitle}
        </h3>

        <div className="mt-4 flex flex-wrap gap-2">
          {analysis.topics.map((topic) => (
            <span
              key={topic}
              className="rounded-full bg-neutral-100 px-3 py-1 text-sm text-neutral-700"
            >
              {topic}
            </span>
          ))}
        </div>

        <dl className="mt-6 space-y-4">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
              정체성
            </dt>
            <dd className="mt-1 text-neutral-700">{analysis.identity}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
              잘 된 영상 패턴
            </dt>
            <dd className="mt-1 text-neutral-700">{analysis.winningPattern}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
