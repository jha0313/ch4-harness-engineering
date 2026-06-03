import type { TrendingVideo } from "@/types";

interface TrendingListProps {
  videos: TrendingVideo[];
}

// ③B 같은 주제의 트렌딩 영상 (시장): 제목·채널·조회수, 새 탭으로 영상 링크.
export default function TrendingList({ videos }: TrendingListProps) {
  return (
    <section>
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutral-400">
        트렌딩 영상
      </h2>
      <ul className="space-y-2">
        {videos.map((video) => (
          <li key={video.videoId}>
            <a
              href={`https://youtube.com/watch?v=${video.videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-4 rounded-lg border border-neutral-200 px-4 py-3 transition hover:border-neutral-300 hover:bg-neutral-50"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-neutral-900">
                  {video.title}
                </p>
                <p className="truncate text-sm text-neutral-500">
                  {video.channelTitle}
                </p>
              </div>
              <span className="shrink-0 text-sm tabular-nums text-neutral-500">
                {video.viewCount.toLocaleString("ko-KR")}회
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
