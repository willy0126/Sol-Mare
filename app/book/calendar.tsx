import { useState, useSyncExternalStore } from 'react';
import { dateLabel, nextMonth, shift } from './dates';
import styles from './book.module.scss';

type Props = {
  first: string;
  last: string;
  arrival: string;
  departure: string;
  onChange: (arrival: string, departure: string) => void;
};

function startOfMonth(value: string) {
  return value.slice(0, 8) + '01';
}

const small = '(max-width: 740px)';
function subscribe(refresh: () => void) {
  const screen = window.matchMedia(small);
  screen.addEventListener('change', refresh);
  return () => screen.removeEventListener('change', refresh);
}

export default function Calendar({ first, last, arrival, departure, onChange }: Props) {
  const [visible, setVisible] = useState(startOfMonth(arrival || first));
  const [hover, setHover] = useState('');
  const initial = startOfMonth(first);
  const mobile = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(small).matches,
    () => false,
  );
  const choosingEnd = Boolean(arrival && !departure);
  const limit = choosingEnd && arrival >= first ? shift(arrival, 7) : last;
  const endMonth = startOfMonth(departure > limit ? departure : limit);
  const final = mobile || endMonth === initial ? endMonth : startOfMonth(shift(endMonth, -1));
  const month = visible < initial ? initial : visible > final ? final : visible;
  const preview = departure || (hover > arrival && hover <= limit ? hover : '');

  function choose(date: string) {
    setHover('');
    if (choosingEnd && date > arrival) {
      onChange(arrival, date);
      setVisible(mobile ? startOfMonth(date) : startOfMonth(arrival));
    } else {
      onChange(date === arrival && !departure ? '' : date, '');
      if (date === shift(nextMonth(startOfMonth(date)), -1) && date !== arrival) {
        setVisible(nextMonth(startOfMonth(date)));
      }
    }
  }

  function renderMonth(start: string) {
    const count = new Date(shift(nextMonth(start), -1)).getUTCDate();
    const offset = new Date(start).getUTCDay();
    return (
      <section key={start} className={styles.month}>
        <h3>
          {start.slice(0, 4)}년 {Number(start.slice(5, 7))}월
        </h3>
        <div className={styles.grid} onMouseLeave={() => setHover('')}>
          {Array.from('일월화수목금토', (label) => (
            <span key={label}>{label}</span>
          ))}
          {Array.from({ length: count }, (_, index) => {
            const date = shift(start, index);
            const disabled = date < first || date > limit;
            const selected = date === arrival || date === departure;
            const inside = arrival && date > arrival && date <= preview;
            return (
              <button
                type="button"
                key={date}
                style={index === 0 ? { gridColumnStart: offset + 1 } : undefined}
                aria-label={
                  dateLabel(date) +
                  (date === arrival ? ' 체크인' : date === departure ? ' 체크아웃' : '')
                }
                aria-pressed={selected}
                className={inside ? styles.inside : ''}
                disabled={disabled}
                onMouseEnter={() => choosingEnd && setHover(date)}
                onClick={() => choose(date)}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <div className={styles.calendar}>
      <div className={styles.months}>
        <button
          type="button"
          className={styles.prev}
          aria-label="이전 달"
          disabled={month <= initial}
          onClick={() => setVisible(startOfMonth(shift(month, -1)))}
        >
          ‹
        </button>
        {renderMonth(month)}
        {!mobile && renderMonth(nextMonth(month))}
        <button
          type="button"
          className={styles.next}
          aria-label="다음 달"
          disabled={month >= final}
          onClick={() => setVisible(nextMonth(month))}
        >
          ›
        </button>
      </div>
      <div className={styles.help}>
        <span role="status">
          {choosingEnd
            ? '체크아웃 날짜를 선택해 주세요.'
            : departure
              ? '날짜를 다시 선택하면 일정이 변경됩니다.'
              : '체크인 날짜를 선택해 주세요.'}
        </span>
        <button
          type="button"
          disabled={!arrival}
          onClick={() => {
            setVisible(initial);
            onChange('', '');
          }}
        >
          날짜 초기화
        </button>
      </div>
    </div>
  );
}
