import MobileHome from "@/components/MobileHome";
import WebHome from "@/components/web/WebHome";

// 모바일(1024px 미만)과 웹(lg 이상)은 화면을 따로 만든다
export default function Home() {
  return (
    <>
      <div className="lg:hidden">
        <MobileHome />
      </div>
      <div className="hidden lg:block">
        <WebHome />
      </div>
    </>
  );
}
