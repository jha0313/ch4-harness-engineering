export interface VideoStat {
  videoId: string;
  title: string;
  viewCount: number;
  publishedAt: string; // ISO 8601
  tags?: string[];
}

export interface TrendingVideo {
  videoId: string;
  title: string;
  channelTitle: string;
  viewCount: number;
  publishedAt: string; // ISO 8601
  url: string;
}

export interface ChannelAnalysis {
  channelTitle: string;
  topics: string[]; // 채널의 핵심 주제
  identity: string; // 채널 정체성 한두 문장
  winningPattern: string; // 잘 된 영상의 공통 패턴
}

export interface Recommendation {
  title: string; // 제목안
  type: string; // 콘텐츠 유형 (예: 리스트형, 튜토리얼)
  reason: string; // 한 줄 이유 (간단히)
  referenceVideoId?: string; // 참고한 트렌딩 영상
}

export interface AnalyzeResult {
  analysis: ChannelAnalysis;
  trending: TrendingVideo[];
  recommendations: Recommendation[];
}
