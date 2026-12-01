"use client"

import { useState } from "react"
import ChipGroup from "@/components/ChipGroup"
import LeaveStepper from "@/components/LeaveStepper"
import MonthToggle from "@/components/MonthToggle"
import PlayStyleCards from "@/components/PlayStyleCards"
import { CHIP_OPTIONS } from "@/lib/api"
import { CONDITION_LABELS } from "@/lib/conditions"

const toggle = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item]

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
