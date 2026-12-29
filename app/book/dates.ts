export const day = 86_400_000;

export function shift(date: string, days: number) {
  return new Date(Date.parse(date) + days * day).toISOString().slice(0, 10);
}

export function nextMonth(date: string) {
  const month = new Date(date);
  const dateNumber = month.getUTCDate();
  month.setUTCDate(1);
  month.setUTCMonth(month.getUTCMonth() + 1);
  const lastDay = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0));
  month.setUTCDate(Math.min(dateNumber, lastDay.getUTCDate()));
  return month.toISOString().slice(0, 10);
}

export function bookingWindow(now = new Date()) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(now);
  const cutoff = Date.parse(today + 'T18:00:00+09:00');
  return {
    first: shift(today, now.getTime() >= cutoff ? 2 : 1),
    last: nextMonth(today),
  };
}

export function dateLabel(date: string) {
  const [, month, dateNumber] = date.split('-');
  return Number(month) + '월 ' + Number(dateNumber) + '일';
}
