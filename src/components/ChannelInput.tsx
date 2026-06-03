interface ChannelInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading: boolean;
}

// ① 채널 핸들/URL 입력 + [분석하기]. 로딩 중에는 입력·버튼을 비활성화한다.
export default function ChannelInput({
  value,
  onChange,
  onSubmit,
  loading,
}: ChannelInputProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex flex-col gap-3 sm:flex-row"
    >
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="@handle 또는 채널 URL"
        disabled={loading}
        className="flex-1 rounded-lg border border-neutral-300 px-4 py-3 text-base outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:bg-neutral-100 disabled:text-neutral-400"
      />
      <button
        type="submit"
        disabled={loading || !value.trim()}
        className="rounded-lg bg-red-600 px-6 py-3 font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-neutral-300"
      >
        {loading ? "분석 중…" : "분석하기"}
      </button>
    </form>
  );
}
