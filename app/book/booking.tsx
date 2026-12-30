'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isValidEmail } from '../lib/email';
import { formatWon, villas, type Villa } from '../villas/villas';
import Calendar from './calendar';
import { bookingWindow, dateLabel, day } from './dates';
import s from './book.module.scss';

type Unit = { id: string; rate: number };
type Result = { units?: Unit[]; id?: string; total?: number; error?: string };
const steps = [
  ['숙박 일정', 'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M8 15h2 M14 15h2'],
  ['빌라 선택', 'M2 12 12 3l10 9 M5 10v11h14V10 M10 21v-7h4v7'],
  ['예약자 정보', 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-2a8 6 0 0 1 16 0v2Z'],
  ['최종 확인', 'M5 3h14v18H5z M8 8h8 M8 12h4 M10 16l2 2 4-4'],
];

function GuestCount({
  label,
  min,
  max,
  value,
  change,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  change: (value: number) => void;
}) {
  return (
    <div className={s.counter} role="group" aria-label={label}>
      <span>{label}</span>
      {Array.from({ length: 4 }, (_, i) => i + min).map((n) => (
        <button
          type="button"
          key={n}
          disabled={n > max}
          aria-pressed={value === n}
          aria-label={label + ' ' + n + '명'}
          onClick={() => change(n)}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

export default function Booking({
  preferred,
  initialWindow,
}: {
  preferred?: Villa;
  initialWindow: ReturnType<typeof bookingWindow>;
}) {
  const [step, setStep] = useState(0);
  const [range, setRange] = useState(initialWindow);
  const [arrival, setArrival] = useState('');
  const [departure, setDeparture] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [units, setUnits] = useState<Unit[]>([]);
  const [unit, setUnit] = useState<Unit>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [confirmed, setConfirmed] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({ name: '', email: '' });
  const nameInput = useRef<HTMLInputElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const submission = useRef('');
  const nights = departure ? (Date.parse(departure) - Date.parse(arrival)) / day : 0;
  const villa = villas.find((v) => unit?.id.startsWith(v.id + '-'));
  const total = (unit?.rate ?? 0) * nights;
  const guests = '성인 ' + adults + '명' + (children ? ' · 아동 ' + children + '명' : '');
  const dates = arrival
    ? arrival.slice(0, 4) +
      '년 ' +
      dateLabel(arrival) +
      ' — ' +
      (departure ? dateLabel(departure) : '체크아웃')
    : '체크인 — 체크아웃';
  const ordered = preferred ? [preferred, ...villas.filter((v) => v.id !== preferred.id)] : villas;

  useEffect(() => {
    const update = () => setRange(bookingWindow());
    update();
    const timer = window.setInterval(update, 30000);
    window.addEventListener('focus', update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', update);
    };
  }, []);

  function go(index: number, notice = '') {
    setStep(index);
    setMessage(notice);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (step === 2) {
      const nameError = name.trim() ? '' : '예약자 이름을 입력해 주세요.';
      const emailError = !email.trim()
        ? '이메일 주소를 입력해 주세요.'
        : isValidEmail(email) && !emailInput.current?.validity.typeMismatch
          ? ''
          : '이메일 주소를 올바르게 입력해 주세요.';
      setErrors({ name: nameError, email: emailError });
      if (nameError || emailError) {
        requestAnimationFrame(() => (nameError ? nameInput : emailInput).current?.focus());
        return;
      }
      submission.current = crypto.randomUUID();
      go(3);
      return;
    }
    const reserve = step === 3;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          arrival,
          departure,
          adults,
          children,
          ...(reserve
            ? {
                action: 'reserve',
                unit: unit?.id,
                total,
                name,
                email,
                requestId: submission.current,
              }
            : { action: 'availability' }),
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 429) {
        setMessage(
          reserve
            ? '예약 요청이 너무 많습니다. 잠시 후 같은 예약을 다시 시도해 주세요.'
            : '예약 조회 요청이 너무 많습니다. 잠시 후 다시 조회해 주세요.',
        );
        if (!reserve) heading.current?.scrollIntoView({ block: 'start' });
        return;
      }
      const result: Result = await response.json();
      if (result.error === 'unavailable' || result.error === 'price_changed') {
        setUnit(undefined);
        go(
          0,
          result.error === 'unavailable'
            ? '선택한 빌라가 마감되었습니다. 다른 빌라나 일정을 확인해 주세요.'
            : '숙박 요금이 변경되었습니다. 빌라를 다시 선택하고 새 금액을 확인해 주세요.',
        );
      } else if (result.error === 'invalid') {
        setRange(bookingWindow());
        go(0, '예약 가능한 날짜와 인원을 다시 확인해 주세요.');
      } else if (response.ok && !reserve && result.units) {
        setUnits(result.units);
        setUnit(undefined);
        go(1);
      } else if (response.ok && reserve && result.id) {
        setConfirmed(result.id);
        go(4);
      } else {
        throw new Error();
      }
    } catch {
      setMessage(
        reserve
          ? '확정 결과를 확인하지 못했습니다. 같은 예약을 다시 시도해 주세요.'
          : '예약 가능 여부를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.',
      );
      if (!reserve) heading.current?.scrollIntoView({ block: 'start' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main id="top" className={s.page}>
      <div className={s.wrap}>
        <header className={s.title}>
          <h1 ref={heading} tabIndex={-1} lang="en">
            {confirmed ? 'Reservation confirmed' : 'Book your stay'}
          </h1>
          <p>
            {
              [
                '머무실 날짜와 인원을 선택해 주세요.',
                '머무실 빌라를 선택해 주세요.',
                '예약하시는 분의 정보를 입력해 주세요.',
                '예약을 확정하기 전에 일정과 금액을 확인해 주세요.',
                '체험 예약이 확정되었습니다.',
              ][step]
            }
          </p>
        </header>
        {!confirmed && (
          <ol className={s.steps} aria-label="예약 진행 단계">
            {steps.map(([label, path], i) => (
              <li key={label} aria-current={step === i ? 'step' : undefined}>
                <button type="button" disabled={i >= step || busy} onClick={() => go(i)}>
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d={path} />
                  </svg>
                  {label}
                </button>
              </li>
            ))}
          </ol>
        )}
        <form noValidate onSubmit={submit}>
          {message && step === 0 && (
            <p role="alert" className={s.error}>
              {message}
            </p>
          )}
          <fieldset className={s.body} disabled={busy}>
            {step === 0 && (
              <>
                <div className={s.guests}>
                  <div className={s.party}>
                    <span>투숙 인원</span>
                    <strong>{guests}</strong>
                  </div>
                  <GuestCount
                    label="성인"
                    min={1}
                    max={4 - children}
                    value={adults}
                    change={setAdults}
                  />
                  <GuestCount
                    label="아동"
                    min={0}
                    max={4 - adults}
                    value={children}
                    change={setChildren}
                  />
                  <p>
                    빌라 한 동 기준 최대 4인
                    <br />
                    아동은 성인과 함께 투숙합니다.
                  </p>
                </div>
                <Calendar
                  {...range}
                  arrival={arrival}
                  departure={departure}
                  onChange={(a, d) => {
                    setArrival(a);
                    setDeparture(d);
                    setMessage('');
                  }}
                />
                <div className={s.bar}>
                  <div>
                    <strong>
                      {dates}
                      {nights > 0 && ' · ' + nights + '박'}
                    </strong>
                    <p>1~7박 · 한 달 이내 입실 · 입실 전날 18시 마감 (KST)</p>
                  </div>
                  <button className={s.action} disabled={!nights || arrival < range.first}>
                    {busy ? '조회 중…' : '예약 가능한 빌라 보기 →'}
                  </button>
                </div>
              </>
            )}
            {step === 1 && (
              <>
                <div className={s.bar}>
                  <strong>
                    {dates} · {nights}박 · {guests}
                  </strong>
                  <button type="button" onClick={() => go(0)}>
                    일정 변경
                  </button>
                </div>
                {!units.length && (
                  <p className={s.empty}>
                    선택하신 일정과 인원에 맞는 빈 빌라가 없습니다. 다른 날짜를 선택해 주세요.
                  </p>
                )}
                {ordered.map((v, i) => {
                  const available = units.filter((item) => item.id.startsWith(v.id + '-'));
                  const [firstUnit] = available;
                  return (
                    <section key={v.id} className={s.villa}>
                      <Image
                        loading={i === 0 ? 'eager' : 'lazy'}
                        src={v.image}
                        alt={v.imageAlt}
                        width={480}
                        height={300}
                        sizes="(max-width: 720px) 90vw, 30vw"
                      />
                      <div>
                        <h2>{v.name}</h2>
                        <p>{v.highlights.join(' · ')}</p>
                        <p>
                          {v.area}㎡ · 최대 {v.maxGuests}인
                        </p>
                        <strong>
                          1박 {formatWon(firstUnit?.rate ?? v.nightlyRate)} (VAT 포함)
                        </strong>
                      </div>
                      <div className={s.options}>
                        {firstUnit ? (
                          <>
                            <span id={v.id + '-remaining'}>{available.length}동 남음</span>
                            <button
                              type="button"
                              className={s.action}
                              aria-label={v.name + ' 선택'}
                              aria-describedby={v.id + '-remaining'}
                              onClick={() => {
                                setUnit(firstUnit);
                                go(2);
                              }}
                            >
                              선택 →
                            </button>
                          </>
                        ) : (
                          <span>{adults + children > v.maxGuests ? '정원 초과' : '예약 마감'}</span>
                        )}
                      </div>
                    </section>
                  );
                })}
              </>
            )}
            {step >= 2 && villa && unit && (
              <div className={s.review}>
                <div>
                  <Image
                    loading="eager"
                    src={villa.image}
                    alt={villa.imageAlt}
                    width={640}
                    height={400}
                    sizes="(max-width: 720px) 90vw, 40vw"
                  />
                  <h2>{villa.name}</h2>
                  <p>
                    {dates} · {nights}박 · {guests}
                  </p>
                  <p>
                    1박 {formatWon(unit.rate)} (VAT 포함) × {nights}박
                  </p>
                  <strong>총 {formatWon(total)}</strong>
                </div>
                <div className={s.fields}>
                  {step === 2 ? (
                    <>
                      <label>
                        예약자 이름
                        <input
                          ref={nameInput}
                          required
                          aria-invalid={!!errors.name}
                          aria-describedby={errors.name ? 'name-error' : undefined}
                          autoComplete="off"
                          maxLength={80}
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name) setErrors((current) => ({ ...current, name: '' }));
                          }}
                          placeholder="예시 이름"
                        />
                      </label>
                      {errors.name && (
                        <span id="name-error" className={s.fieldError}>
                          {errors.name}
                        </span>
                      )}
                      <label>
                        이메일
                        <input
                          ref={emailInput}
                          type="email"
                          required
                          aria-invalid={!!errors.email}
                          aria-describedby={errors.email ? 'email-error' : undefined}
                          autoComplete="off"
                          maxLength={254}
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors((current) => ({ ...current, email: '' }));
                          }}
                          placeholder="guest@example.com"
                        />
                      </label>
                      {errors.email && (
                        <span id="email-error" className={s.fieldError}>
                          {errors.email}
                        </span>
                      )}
                      <p>
                        실제 개인정보 대신 예시 이름과 이메일을 입력해
                        주세요.
                      </p>
                    </>
                  ) : (
                    <>
                      {confirmed && (
                        <div className={s.number}>
                          예약번호<strong>{confirmed}</strong>
                        </div>
                      )}
                      <p>예약자　{name}</p>
                      <p>이메일　{email}</p>
                    </>
                  )}
                  <p>실제 숙박 예약이나 결제가 발생하지 않습니다.</p>
                  {confirmed ? (
                    <Link href="/villas" className={s.action}>
                      빌라 둘러보기 →
                    </Link>
                  ) : (
                    <>
                      <button className={s.action}>
                        {step === 2 ? '예약 내용 확인 →' : busy ? '확정 중…' : '체험 예약 확정'}
                      </button>
                      <button type="button" onClick={() => go(step - 1)}>
                        이전 단계
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </fieldset>
          {message && step !== 0 && (
            <p role="alert" className={s.error}>
              {message}
            </p>
          )}
        </form>
      </div>
    </main>
  );
}
