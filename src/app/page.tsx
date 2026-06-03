"use client";

import { useState } from "react";
import type { AnalyzeResult } from "@/types";
import ChannelInput from "@/components/ChannelInput";
import LoadingState from "@/components/LoadingState";
import ChannelAnalysis from "@/components/ChannelAnalysis";
import TrendingList from "@/components/TrendingList";
import RecommendCard from "@/components/RecommendCard";

// 단일 페이지 + 상태 전환 (ADR-001). 입력/로딩/결과를 useState로만 관리한다.
export default function Home() {
  const [handle, setHandle] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze() {
    if (!handle.trim() || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "분석에 실패했습니다. 잠시 후 다시 시도해주세요.");
        return;
      }
      setResult(data as AnalyzeResult);
    } catch {
      setError("네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  }

  // 추천 카드의 참고 영상(videoId)을 트렌딩 제목으로 보여주기 위한 조회 맵.
  const trendingTitleById = new Map(
    result?.trending.map((v) => [v.videoId, v.title]),
  );

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:py-20">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-neutral-900">NextUp</h1>
        <p className="mt-2 text-neutral-500">
          채널 핸들 하나로 다음에 찍을 콘텐츠 아이디어를 받아보세요.
        </p>
      </header>

      <ChannelInput
        value={handle}
        onChange={setHandle}
        onSubmit={handleAnalyze}
        loading={loading}
      />

      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && <LoadingState />}

      {result && !loading && (
        <div className="mt-12 space-y-12">
          {/* A: 내 채널 분석 */}
          <ChannelAnalysis analysis={result.analysis} />

          {/* B: 트렌딩 영상 */}
          <TrendingList videos={result.trending} />

          {/* C: 다음 콘텐츠 추천 (최종 목적, 가장 강조) */}
          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutral-400">
              다음 콘텐츠 추천
            </h2>
            <div className="space-y-4">
              {result.recommendations.map((rec, i) => (
                <RecommendCard
                  key={i}
                  recommendation={rec}
                  referenceTitle={
                    rec.referenceVideoId
                      ? trendingTitleById.get(rec.referenceVideoId)
                      : undefined
                  }
                />
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
