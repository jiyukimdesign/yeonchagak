import { diffDays } from "./calendar";
import { defaultWhy } from "./text";
import type { Plan } from "./types";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_DAYS = 60;
const MAX_LEAVE = 31;
const MAX_WHY = 100;

function isDate(value: string | null): value is string {
  if (!value || !DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** /api/ics 쿼리를 연휴 조합으로 바꾼다. 형식이 틀리면 null */
export function parseIcsQuery(params: URLSearchParams): Plan | null {
  const start = params.get("start");
  const end = params.get("end");
  if (!isDate(start) || !isDate(end) || end < start || diffDays(start, end) + 1 > MAX_DAYS) return null;

  const leaveRaw = params.get("leave") ?? "";
  const leaveDates = leaveRaw === "" ? [] : leaveRaw.split(",");
  if (leaveDates.length > MAX_LEAVE) return null;
  for (const d of leaveDates) {
    if (!isDate(d) || d < start || d > end) return null;
  }
  const unique = [...new Set(leaveDates)].sort();

  const plan: Plan = { id: "ics", start, end, leaveDates: unique, why: "" };
  const why = (params.get("why") ?? "").slice(0, MAX_WHY).trim();
  plan.why = why !== "" ? why : defaultWhy(plan);
  return plan;
}

const MAX_PLANS = 12;

/** 연휴 여러 개를 한 파일에 담는 요청. plan 값마다 연휴 하나(start·end·leave 쿼리)가 들어 있다. 하나라도 틀리면 null */
export function parseIcsPlans(params: URLSearchParams): Plan[] | null {
  const raw = params.getAll("plan");
  if (raw.length === 0 || raw.length > MAX_PLANS) return null;
  const plans: Plan[] = [];
  for (const [i, item] of raw.entries()) {
    const plan = parseIcsQuery(new URLSearchParams(item));
    if (!plan) return null;
    plans.push({ ...plan, id: `ics${i}` });
  }
  return plans;
}

/** 연휴 여러 개를 한 파일로 받는 주소 */
export function icsPlansPath(plans: readonly Plan[], download: boolean): string {
  const params = new URLSearchParams();
  for (const p of plans) params.append("plan", icsPath(p, false).split("?")[1]);
  if (download) params.set("download", "1");
  return `/api/ics?${params}`;
}

/** 일정 파일 주소. 서버가 text/calendar로 내려 줘서 아이폰 사파리가 "캘린더에 추가" 창을 띄운다 */
export function icsPath(plan: Plan, download: boolean): string {
  const params = new URLSearchParams({ start: plan.start, end: plan.end });
  if (plan.leaveDates.length > 0) params.set("leave", plan.leaveDates.join(","));
  if (plan.why) params.set("why", plan.why.slice(0, MAX_WHY));
  if (download) params.set("download", "1");
  return `/api/ics?${params}`;
}

