"use client"

import { useState } from "react"
import CalendarSheet from "@/components/CalendarSheet"
import ChipGroup from "@/components/ChipGroup"
import LeaveStepper from "@/components/LeaveStepper"
import MonthToggle from "@/components/MonthToggle"
import PlayStyleCards from "@/components/PlayStyleCards"
import { Button } from "@/components/ui/button"
import { CHIP_OPTIONS } from "@/lib/api"
import { CALENDAR_OPTIONS, type CalendarTarget } from "@/lib/calendarLinks"
import { CONDITION_LABELS } from "@/lib/conditions"

const toggle = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item]

export function CalendarSheetDemo() {
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState<CalendarTarget | null>(null)
  return (
    <div className="flex items-center gap-3">
      <Button type="button" variant="accent" size="cta" onClick={() => setOpen(true)}>
        캘린더에 담기
      </Button>
      <span className="text-sm text-muted-foreground">
        {picked ? `선택: ${CALENDAR_OPTIONS.find((o) => o.target === picked)?.label}` : "눌러서 선택창 열기 (여기서는 일정을 보내지 않음)"}
      </span>
      <CalendarSheet open={open} onPick={setPicked} onClose={() => setOpen(false)} />
    </div>
  )
}

export function StepperDemo() {
  const [value, setValue] = useState(8)
  return <LeaveStepper value={value} onChange={setValue} />
}

export function PlayStyleDemo() {
  const [chips, setChips] = useState<string[]>(["최대한 길게"])
  return <PlayStyleCards options={CHIP_OPTIONS} selected={chips} onToggle={(c) => setChips((p) => toggle(p, c))} />
}

export function MonthToggleDemo() {
  const [months, setMonths] = useState<number[]>([6])
  return <MonthToggle selected={months} onToggle={(m) => setMonths((p) => toggle(p, m))} />
}

export function ConditionChipDemo() {
  const [extras, setExtras] = useState<string[]>([])
  return <ChipGroup options={CONDITION_LABELS} selected={extras} onToggle={(e) => setExtras((p) => toggle(p, e))} />
}
