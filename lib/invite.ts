import { type AvoidRange, decodeRanges, encodeRanges } from "./avoid";

export const DEFAULT_LEAVE = 8;
export const MAX_LEAVE = 25;

export interface InviteParams {
  leave: number;
  excludeMonths: number[];
  /** 초대한 사람이 피하는 기간 */
  avoidRanges: AvoidRange[];
  /** 범위를 벗어난 값이 있어 기본값으로 바꿨는지 */
  invalid: boolean;
}

type RawParam = string | string[] | undefined;

const firstValue = (v: RawParam) => (Array.isArray(v) ? v[0] : v);

export function parseInvite(leaveRaw: RawParam, exRaw: RawParam, avRaw?: RawParam): InviteParams {
  let invalid = false;

  let leave = DEFAULT_LEAVE;
  const leaveText = firstValue(leaveRaw);
  if (leaveText !== undefined) {
    const n = Number(leaveText);
    if (leaveText.trim() !== "" && Number.isInteger(n) && n >= 0 && n <= MAX_LEAVE) {
      leave = n;
    } else {
      invalid = true;
    }
  }

  const months = new Set<number>();
  const exText = firstValue(exRaw);
  if (exText) {
    for (const part of exText.split(",")) {
      const n = Number(part);
      if (part.trim() !== "" && Number.isInteger(n) && n >= 1 && n <= 12) {
        months.add(n);
      } else {
        invalid = true;
      }
    }
  }

  const av = decodeRanges(firstValue(avRaw));
  if (av.invalid) invalid = true;

  return { leave, excludeMonths: [...months].sort((a, b) => a - b), avoidRanges: av.ranges, invalid };
}

export function buildInviteUrl(
  origin: string,
  leave: number,
  excludeMonths: number[],
  path = "/invite",
  avoidRanges: readonly AvoidRange[] = [],
): string {
  const params = new URLSearchParams({ leave: String(leave) });
  if (excludeMonths.length > 0) params.set("ex", excludeMonths.join(","));
  if (avoidRanges.length > 0) params.set("av", encodeRanges(avoidRanges));
  return `${origin}${path}?${params}`;
}
