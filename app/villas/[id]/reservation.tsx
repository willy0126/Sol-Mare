import Link from 'next/link';
import { formatWon, type Villa } from '../villas';
import styles from './reservation.module.scss';

export default function Reservation({ villa }: { villa: Villa }) {
  return (
    <section id="reservation" className={styles.reservation} aria-labelledby="reserve-title">
      <div>
        <h2 id="reserve-title" lang="en">
          Reservation
        </h2>
        <p className={styles.price}>
          1박 <span>{formatWon(villa.nightlyRate)}</span> (VAT 포함)
        </p>
        <p>빌라 1동 · 최대 {villa.maxGuests}인 · 1~7박</p>
      </div>
      <div>
        <Link href={`/book?villa=${villa.id}`}>날짜 및 예약 가능 여부 확인 →</Link>
        <p>입실 전날 오후 6시까지 예약할 수 있습니다. (한국 시간 기준)</p>
      </div>
    </section>
  );
}
