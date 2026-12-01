import MobileHome from "@/components/MobileHome";

// 모바일과 웹은 같은 화면을 쓴다. 웹에서는 가운데에 조금 더 넓게 놓는다
export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[640px]">
      <MobileHome />
    </div>
  );
}
