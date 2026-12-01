export interface Plan {
  id: string;
  /** 연휴 첫날 (YYYY-MM-DD) */
  start: string;
  /** 연휴 마지막날 (YYYY-MM-DD) */
  end: string;
  /** 연차를 쓰는 날. 2027년 날짜만 허용 */
  leaveDates: string[];
  why: string;
  /** 선호 달을 지정했는데 그 달이 아닌 조합일 때 true */
  notPreferred?: boolean;
}
