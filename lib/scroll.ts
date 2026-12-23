/**
 * 화면을 바꾼 뒤 모든 스크롤을 맨 위로 돌린다. 문서·안쪽 스크롤은 물론 overflow:hidden인 틀도 포커스나 이전 위치 때문에
 * 밀려 있을 수 있어서(아이폰 WebView) 같이 돌린다. 달력 애니메이션 등으로 한 번 더 밀릴 수 있어 짧게 두 번 더 확인한다
 */
export function resetScroll(): void {
  const run = () => {
    window.scrollTo(0, 0);
    document.querySelectorAll<HTMLElement>(".overflow-y-auto, .overflow-hidden").forEach((el) => {
      if (el.scrollTop !== 0) el.scrollTop = 0;
    });
  };
  run();
  requestAnimationFrame(run);
  setTimeout(run, 120);
}
