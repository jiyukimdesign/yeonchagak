import type { Metadata } from "next"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import Legend from "@/components/Legend"
import Logo from "@/components/Logo"
import MonthCalendar from "@/components/MonthCalendar"
import { BonusBadge } from "@/components/PlanCard"
import { CalendarSheetDemo, ConditionChipDemo, MonthToggleDemo, PlayStyleDemo, StepperDemo } from "./BrandDemos"

export const metadata: Metadata = { title: "디자인 시스템 · 연차각" }

const buttonVariants = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const
const brandButtonVariants = ["accent", "ink", "line", "chip", "month", "play", "stepper", "stepperAlt"] as const

/** 연차각 고유 색 토큰 (app/globals.css @theme). 클래스 이름은 bg-<name> */
const tokens = [
  { group: "바탕·글자", items: [["paper", "#f2f3f6"], ["ink", "#111827"], ["line", "#e2e4ea"]] },
  { group: "테트리스 판", items: [["board", "#5c6075"], ["board-deep", "#4d5166"], ["block", "#ffffff"], ["block-edge", "#c9ccd8"]] },
  { group: "민트 (연차 블록·숫자·강조). 이름은 pink·hot이지만 값은 민트. 밝은 초록과 연한 초록만 쓴다", items: [["pink", "#1fe0b0"], ["pink-soft", "#d9f7ee"], ["pink-edge", "#8de8cd"]] },
  { group: "민트 (버튼·강조)", items: [["brand", "#00c896"], ["hot", "#00c896"], ["hot-edge", "#00c896"]] },
] as const
const SAMPLE_PLAN = { start: "2027-09-11", end: "2027-09-19", leaveDates: ["2027-09-13", "2027-09-17"] }
const buttonSizes = ["xs", "sm", "default", "lg"] as const
const iconSizes = ["icon-xs", "icon-sm", "icon", "icon-lg"] as const
const badgeVariants = ["default", "secondary", "destructive", "outline", "ghost", "link"] as const

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="border-b pb-2 text-xl font-bold">{title}</h2>
      {children}
    </section>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}

export default function DesignSystemPage() {
  return (
    <div className="space-y-12 py-4">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold">디자인 시스템</h1>
        <p className="text-muted-foreground">
          shadcn/ui 컴포넌트와 연차각 토큰·테트리스 컴포넌트를 variant와 상태별로 모아 본다.
        </p>
      </header>

      <Section title="Button">
        <Row label="variant">
          {buttonVariants.map((v) => (
            <Button key={v} variant={v}>{v}</Button>
          ))}
        </Row>
        <Row label="size">
          {buttonSizes.map((s) => (
            <Button key={s} size={s}>{s}</Button>
          ))}
        </Row>
        <Row label="icon size">
          {iconSizes.map((s) => (
            <Button key={s} size={s} variant="outline" aria-label={s}>+</Button>
          ))}
        </Row>
        <Row label="disabled">
          {buttonVariants.map((v) => (
            <Button key={v} variant={v} disabled>{v}</Button>
          ))}
        </Row>
        <Row label="aria-invalid">
          <Button variant="outline" aria-invalid>invalid</Button>
        </Row>
      </Section>

      <Section title="연차각 토큰">
        <div className="grid gap-4 sm:grid-cols-2">
          {tokens.map((g) => (
            <div key={g.group} className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">{g.group}</p>
              <div className="flex flex-wrap gap-3">
                {g.items.map(([name, hex]) => (
                  <div key={name} className="space-y-1 text-xs">
                    <span className="block h-12 w-20 rounded-control border border-line" style={{ background: hex }} />
                    <p className="font-bold">{name}</p>
                    <p className="num text-muted-foreground">{hex}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <Row label="모서리 위계: panel 20px > control 12px > cell 8px">
          <span className="rounded-panel bg-board px-6 py-4 text-white">panel</span>
          <span className="rounded-control bg-board px-6 py-4 text-white">control</span>
          <span className="rounded-cell bg-board px-6 py-4 text-white">cell</span>
        </Row>
        <Row label="블록 (.tile): 모서리 10px · 오른쪽·아래 2px 테두리 · 아래 3px 그림자. 색만 tile-white / pink / hot / dark / ghost">
          <div className="flex gap-3 rounded-panel bg-board p-4">
            <span className="tile tile-white h-11 w-14" />
            <span className="tile tile-pink h-11 w-14" />
            <span className="tile tile-hot h-11 w-14" />
            <span className="tile tile-dark h-11 w-14" />
            <span className="tile tile-ghost h-11 w-14" />
          </div>
        </Row>
        <Row label="빈 칸 (.slot): 점선, 높이는 블록의 그림자(--tile-lift)만큼 키운다">
          <div className="flex gap-3 rounded-panel bg-board p-4">
            <span className="tile tile-white h-11 w-14" />
            <span className="slot !h-[calc(44px+var(--tile-lift))] w-14" />
          </div>
        </Row>
      </Section>

      <Section title="연차각 Button variant">
        <Row label="일반 버튼: 납작한 1px 테두리, 모서리 12px, 그림자 없음. 블록(달력 칸·연차 블록 칸)만 tile 모양이다">
          {brandButtonVariants.map((v) => (
            <Button key={v} variant={v} size="cta">{v}</Button>
          ))}
        </Row>
        <Row label="aria-pressed (chip · month · play)">
          {(["chip", "month", "play"] as const).map((v) => (
            <Button key={v} variant={v} size="cta" aria-pressed>{v} pressed</Button>
          ))}
        </Row>
        <Row label="판 위 버튼 (blockWhite · blockGhost)">
          <div className="flex gap-3 rounded-panel bg-board p-4">
            <Button variant="blockGhost" size="board">− 블록 빼기</Button>
            <Button variant="blockWhite" size="board">+ 블록 넣기</Button>
          </div>
        </Row>
        <Row label="disabled">
          <Button variant="accent" size="cta" disabled>accent</Button>
        </Row>
      </Section>

      <Section title="연차각 컴포넌트">
        <Row label="Logo · STAGE 배지 · 덤 배지 (+N일 덤 = 총 연휴 − 연차)">
          <Logo />
          <span className="rounded-full bg-board px-3 py-1 text-[11px] font-black tracking-wider text-white">STAGE 2027</span>
          <BonusBadge days={9} />
        </Row>
        <div className="max-w-[440px] space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">LeaveStepper (연차 블록 판, 큰 숫자를 눌러 키보드로 입력 0~25)</p>
            <StepperDemo />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">PlayStyleCards (방식 칩)</p>
            <PlayStyleDemo />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">MonthToggle (피하고 싶은 달)</p>
            <MonthToggleDemo />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">ChipGroup (조건 칩)</p>
            <ConditionChipDemo />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Legend · MonthCalendar (연차 = 연한 민트 블록, 공휴일·연휴 속 주말 = 흰 블록, 연휴 밖 = 점선. "연차"와 공휴일 이름은 블록 아래)</p>
            <Legend />
            <div className="rounded-panel bg-board p-5">
              <MonthCalendar plan={SAMPLE_PLAN} />
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">CalendarSheet (캘린더에 담기 선택창: 애플·구글·아웃룩·네이버·파일)</p>
            <CalendarSheetDemo />
          </div>
        </div>
      </Section>

      <Section title="Input">
        <div className="grid gap-4 sm:grid-cols-2">
          <Row label="default"><Input placeholder="연차 개수" /></Row>
          <Row label="filled"><Input defaultValue="7개" /></Row>
          <Row label="disabled"><Input placeholder="비활성" disabled /></Row>
          <Row label="aria-invalid"><Input defaultValue="잘못된 값" aria-invalid /></Row>
          <Row label="type=number"><Input type="number" defaultValue={3} /></Row>
          <Row label="type=file"><Input type="file" /></Row>
        </div>
      </Section>

      <Section title="Card">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>연차 7개로 16일</CardTitle>
              <CardDescription>5/1 ~ 5/16</CardDescription>
              <CardAction><Badge>추천</Badge></CardAction>
            </CardHeader>
            <CardContent>header · action · content · footer 조합</CardContent>
            <CardFooter className="gap-2">
              <Button size="sm">캘린더에 담기</Button>
              <Button size="sm" variant="outline">공유</Button>
            </CardFooter>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardTitle>작은 카드 (size=sm)</CardTitle>
              <CardDescription>설명 텍스트</CardDescription>
            </CardHeader>
            <CardContent>내용만 있는 형태</CardContent>
          </Card>
        </div>
      </Section>

      <Section title="Badge">
        <Row label="variant">
          {badgeVariants.map((v) => (
            <Badge key={v} variant={v}>{v}</Badge>
          ))}
        </Row>
      </Section>

      <Section title="Dialog">
        <Row label="default (닫기 버튼 포함)">
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>열기</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>캘린더에 담을까요?</DialogTitle>
                <DialogDescription>선택한 연휴 조합이 .ics 파일로 저장돼요.</DialogDescription>
              </DialogHeader>
              <Input placeholder="일정 이름" />
              <DialogFooter showCloseButton>
                <Button>저장</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </Row>
        <Row label="showCloseButton=false">
          <Dialog>
            <DialogTrigger render={<Button variant="secondary" />}>닫기 버튼 없음</DialogTrigger>
            <DialogContent showCloseButton={false}>
              <DialogHeader>
                <DialogTitle>정말 지울까요?</DialogTitle>
                <DialogDescription>되돌릴 수 없어요.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>취소</DialogClose>
                <Button variant="destructive">지우기</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </Row>
      </Section>
    </div>
  )
}
