export interface Plan {
  id: string;
  /** 연휴 첫날 (YYYY-MM-DD) */
  start: string;
  /** 연휴 마지막날 (YYYY-MM-DD) */
  end: string;
  /** 연차를 쓰는 날. 2027~2028년 날짜만 허용 */
  leaveDates: string[];
  /** 반차를 쓰는 날. 연휴 바로 앞뒤 평일 하나씩만 붙고, 하나당 0.5일을 더 쉰다 */
  halfDates?: string[];
  why: string;
  /** 선호 달을 지정했는데 그 달이 아닌 조합일 때 true */
  notPreferred?: boolean;
}
