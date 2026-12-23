#!/usr/bin/env bash
# 토스 미니앱 번들을 만든다. 작업 폴더는 건드리지 않고 임시 폴더에서 빌드한다.
# 사용: scripts/build-toss.sh            출시용 (테스트 화면 없음)
#       TOSS_TEST=1 scripts/build-toss.sh   실기기 테스트용 (/toss-test 포함)
# 결과: 이 폴더의 out/ 과 *.ait
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

rsync -a --exclude node_modules --exclude .next --exclude .next-toss --exclude out \
  --exclude .git --exclude docs --exclude refer --exclude captures --exclude '*.ait' "$ROOT/" "$TMP/"
ln -s "$ROOT/node_modules" "$TMP/node_modules"

# 정적 내보내기에 안 맞는 서버 라우트는 번들에서 뺀다 (토스 빌드는 /api/plan을 부르지 않고 기기에서 계산한다)
rm -rf "$TMP/app/api"

# 실기기 테스트 화면은 TOSS_TEST=1일 때만 넣는다. 출시 빌드는 그냥 돌린다
if [ "${TOSS_TEST:-0}" = "1" ]; then
  export NEXT_PUBLIC_TOSS_TEST=1
else
  rm -rf "$TMP/app/toss-test" "$TMP/components/TossTestLink.tsx"
  sed -i '' '/TossTestLink/d' "$TMP/app/layout.tsx"
fi

cd "$TMP"
export BUILD_TARGET=toss
export NEXT_PUBLIC_BUILD_TARGET=toss
npx next build
npx ait build

rm -rf "$ROOT/out" "$ROOT"/*.ait
cp -R "$TMP/out" "$ROOT/out"
cp "$TMP"/*.ait "$ROOT/" 2>/dev/null || true
echo "done: $ROOT/out"
