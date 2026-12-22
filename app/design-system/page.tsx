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
import TossDemos from "./TossDemos"

export const metadata: Metadata = { title: "디자인 시스템 · 연차각" }

const buttonVariants = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const
/** 메인 화면(`/`, `/invite`) 색. 토큰 없이 컴포넌트에 hex로 직접 쓴다 */
const tossColors = [
  { group: "파랑 (주 버튼·연차·선택)", items: ["#3B6CF6", "#2F5AD6", "#BFD2FC", "#E8F0FE", "#F3F7FF"] },
  { group: "글자 (진한 순)", items: ["#191F28", "#333D4B", "#4E5968", "#6B7684", "#8B95A1", "#B0B8C1", "#C4C9D0"] },
  { group: "바탕·선", items: ["#F9FAFB", "#F2F4F6", "#EBEEF1", "#E5E8EB", "#D1D6DB"] },
  { group: "주말·친구", items: ["#F04452", "#E5589B"] },
]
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
          메인 화면(/)의 색·컴포넌트와 shadcn/ui 컴포넌트를 모아 본다.
        </p>
      </header>

      <Section title="메인 색 (/)">
        <div className="grid gap-4 sm:grid-cols-2">
          {tossColors.map((g) => (
            <div key={g.group} className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">{g.group}</p>
              <div className="flex flex-wrap gap-3">
                {g.items.map((hex) => (
                  <div key={hex} className="space-y-1 text-xs">
                    <span className="block h-12 w-20 rounded-control border border-line" style={{ background: hex }} />
                    <p className="num text-muted-foreground">{hex}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="메인 컴포넌트 (/)">
        <TossDemos />
      </Section>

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
