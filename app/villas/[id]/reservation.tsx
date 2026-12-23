'use client';

import { useState, useSyncExternalStore } from 'react';
import { formatWon, type Villa } from '../villas';
import styles from './reservation.module.scss';

// 한 동을 연박 내내 쓸 수 있어야 한다. 퇴실일과 다음 입실일은 겹치지 않는다.
const exampleStays = [
  { villa: 'essential', unit: 1, from: '2027-05-01', to: '2027-05-04' },
  { villa: 'essential', unit: 2, from: '2027-05-04', to: '2027-05-06' },
  { villa: 'suite', unit: 1, from: '2027-05-01', to: '2027-05-06' },
  { villa: 'signature', unit: 1, from: '2027-05-02', to: '2027-05-04' },
];

function availableUnits(villa: Villa, arrival: string, departure: string) {
  const occupied = new Set(
    exampleStays
      .filter((stay) => stay.villa === villa.id && stay.from < departure && stay.to > arrival)
      .map((stay) => stay.unit),
  );
  return villa.units - occupied.size;
}

const localDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' });
const day = 86_400_000;

function subscribeToDate(refresh: () => void) {
  const timer = window.setInterval(refresh, 60_000);
  window.addEventListener('focus', refresh);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener('focus', refresh);
  };
}

export default function Reservation({ villa }: { villa: Villa }) {
  const [arrival, setArrival] = useState('');
  const [departure, setDeparture] = useState('');
  const [guests, setGuests] = useState<number>(villa.minGuests);
  const [checked, setChecked] = useState(false);
  // 정적 페이지를 빌드한 날짜 대신 숙소 현지의 오늘을 사용한다.
  const today = useSyncExternalStore(
    subscribeToDate,
    () => localDate.format(),
    () => '',
  );
  const nights = (Date.parse(departure) - Date.parse(arrival)) / day;
  const available = checked && arrival >= today ? availableUnits(villa, arrival, departure) : null;
  const earliestArrival = arrival > today ? arrival : today;
  const nextDay = earliestArrival
    ? new Date(Date.parse(earliestArrival) + day).toISOString().slice(0, 10)
    : undefined;

  return (
    <section
      id="reservation"
      tabIndex={-1}
      className={styles.reservation}
      aria-labelledby="reserve-title"
    >
      <div>
        <h2 id="reserve-title" lang="en">
          Reservation
        </h2>
        <p className={styles.price}>
          1박 <span>{formatWon(villa.nightlyRate)}</span>
        </p>
        <p>빌라 1동 기준 · 세금 및 봉사료 포함</p>
      </div>
      <form
        onChange={() => setChecked(false)}
        onSubmit={(event) => {
          event.preventDefault();
          setChecked(true);
        }}
      >
        <div className={styles.fields}>
          <label>
            체크인
            <input
              type="date"
              required
              min={today}
              value={arrival}
              onChange={(event) => {
                const date = event.target.value;
                setArrival(date);
                if (departure <= date) setDeparture('');
              }}
            />
          </label>
          <label>
            체크아웃
            <input
              type="date"
              required
              min={nextDay}
              value={departure}
              onChange={(event) => setDeparture(event.target.value)}
            />
          </label>
          <label>
            투숙 인원
            <select value={guests} onChange={(event) => setGuests(Number(event.target.value))}>
              {Array.from({ length: villa.maxGuests - villa.minGuests + 1 }, (_, i) => (
                <option key={i} value={villa.minGuests + i}>
                  {villa.minGuests + i}인
                </option>
              ))}
            </select>
          </label>
        </div>
        <button type="submit">예약 가능 여부 확인</button>
        <div role="status" className={styles.result}>
          {available !== null && (
            <p>
              {available > 0
                ? `${guests}인 · ${nights}박 · 총 ${formatWon(villa.nightlyRate * nights)} · ${available}동 예약 가능`
                : '선택한 기간에 연속으로 머물 수 있는 빌라가 없습니다. 다른 날짜를 선택해 주세요.'}
            </p>
          )}
        </div>
        <p>예시 예약 내역으로 조회하는 체험용 화면입니다. 실제 예약은 진행되지 않습니다.</p>
      </form>
    </section>
  );
}
