import HomeFlow from "@/components/home/HomeFlow";

// 시안: money-trans 같은 민트 톤. 구조와 계산은 메인과 같고 색·블록 모양 값만 다르다
export default function MintProposal() {
  return (
    <div className="theme-mint fixed inset-0 z-10">
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
      <HomeFlow />
    </div>
  );
}
