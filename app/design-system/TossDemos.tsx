"use client"

import { useState } from "react"
import { CHIP_KEYFRAMES } from "@/components/chipMotion"
import { ChipIcon } from "@/components/toss/StyleChips"
import TossCalendar from "@/components/toss/TossCalendar"
import TossMonths from "@/components/toss/TossMonths"
import TossRangeSheet from "@/components/toss/TossRangeSheet"
import TossSheet from "@/components/toss/TossSheet"
import TossStepper from "@/components/toss/TossStepper"
import { PRIMARY, SECONDARY, SUB, TITLE } from "@/components/toss/theme"
import YearSummary from "@/components/YearSummary"
import { CHIP_OPTIONS } from "@/lib/api"
import type { AvoidRange } from "@/lib/avoid"
import type { Plan } from "@/lib/types"
import { summarizeYear } from "@/lib/yearSummary"

// 실제 화면 컴포넌트를 그대로 쓴다. Amplitude 이벤트를 보내는 컴포넌트(TossAvoid·TossEdit·TossFeedback)는 넣지 않는다
const PLAN = { start: "2027-09-11", end: "2027-09-19", leaveDates: ["2027-09-13", "2027-09-17"] }
const YEAR_PLANS = [
  { id: "demo-1", start: "2027-02-27", end: "2027-03-01", leaveDates: [] },
  { id: "demo-2", ...PLAN },
] as unknown as Plan[]

const toggle = (list: number[], m: number) => (list.includes(m) ? list.filter((x) => x !== m) : [...list, m])

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-[#8B95A1]">{label}</p>
      {children}
    </div>
  )
}

export default function TossDemos() {
  const [value, setValue] = useState(8)
  const [blue, setBlue] = useState<number[]>([6])
  const [dark, setDark] = useState<number[]>([6])
  const [chip, setChip] = useState<string>(CHIP_OPTIONS[0])
  const [sheet, setSheet] = useState<"calendar" | "range" | null>(null)
  const [ranges, setRanges] = useState<AvoidRange[]>([])
  return (
    <div className="max-w-[440px] space-y-8 rounded-panel bg-white p-6 text-[#191F28]">
      <style>{CHIP_KEYFRAMES}</style>
      <Item label="글자: TITLE · SUB (Noto Sans KR)">
        <h3 className={TITLE}>남은 연차가{"\n"}몇 개예요?</h3>
        <p className={SUB}>2027~2028년 공휴일 기준으로 계산해요</p>
      </Item>
      <Item label="버튼: PRIMARY · SECONDARY (높이 56px, 모서리 16px)">
        <button type="button" className={PRIMARY}>연차각 재기</button>
        <button type="button" className={PRIMARY} disabled>disabled</button>
        <button type="button" className={SECONDARY}>이전</button>
      </Item>
      <Item label="스테퍼 (상자 · 기본)">
        <TossStepper boxed value={value} onChange={setValue} max={25} />
        <TossStepper value={value} onChange={setValue} max={25} />
      </Item>
      <Item label="방식 아이콘 (쉬는 방식 그림, 누르면 움직임)">
        <div className="flex gap-2">
          {CHIP_OPTIONS.map((c) => (
            <button key={c} type="button" aria-label={c} aria-pressed={chip === c} onClick={() => setChip(c)}>
              <ChipIcon chip={c} on={chip === c} />
            </button>
          ))}
        </div>
      </Item>
      <Item label="달 칩 파랑 (초대 화면)">
        <TossMonths selected={blue} onToggle={(m) => setBlue((p) => toggle(p, m))} />
      </Item>
      <Item label="달 칩 진회색 · 6열 (피할 때)">
        <TossMonths tone="dark" cols={6} selected={dark} onToggle={(m) => setDark((p) => toggle(p, m))} />
      </Item>
      <Item label="달력 (연차 = 파란 원, 연휴 = 연파랑 띠)">
        <TossCalendar plan={PLAN} />
      </Item>
      <Item label="달력 · 친구 (초대 결과, 파랑 = 나 · 분홍 = 친구)">
        <TossCalendar plan={PLAN} withFriend />
      </Item>
      <Item label="1년 요약">
        <YearSummary summary={summarizeYear(YEAR_PLANS, 3)} theme="toss" onSelect={() => {}} />
      </Item>
      <Item label="바텀시트: 캘린더 선택 · 기간 고르기 (모서리 24px, 배경 검정 40%)">
        <button type="button" className={SECONDARY} onClick={() => setSheet("calendar")}>캘린더 선택창 열기</button>
        <button type="button" className={SECONDARY} onClick={() => setSheet("range")}>피할 기간 고르기 열기</button>
        <p className={SUB}>{ranges[0] ? `고른 기간: ${ranges[0].start} ~ ${ranges[0].end}` : "여기서는 일정을 보내지 않아요"}</p>
      </Item>
      <TossSheet open={sheet === "calendar"} onPick={() => {}} onClose={() => setSheet(null)} />
      {sheet === "range" && (
        <TossRangeSheet avoidMonths={dark} ranges={ranges} onClose={() => setSheet(null)} onConfirm={(r) => { setRanges([r]); setSheet(null) }} />
      )}
    </div>
  )
}
