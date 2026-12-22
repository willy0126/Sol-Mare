'use client';

import Image from 'next/image';
import { useState, type CSSProperties } from 'react';
import styles from './day.module.scss';

const dayMoments = [
  {
    time: 'Morning - 8 : 00 AM',
    title: '햇살과 함께 시작하는 아침',
    description: '바다를 바라보며 천천히 하루를 시작합니다.',
    image: '/images/day-morning-v2.webp',
    alt: '테라스 테이블에 놓인 빵과 오렌지 주스',
  },
  {
    time: 'Afternoon - 12 : 00 PM',
    title: '바다를 곁에 둔 오후',
    description: '물가와 해안의 풍경 속에서 나만의 속도로 머뭅니다.',
    image: '/images/day-afternoon-v3.webp',
    alt: '바다가 보이는 사우나에서 쉬는 두 사람',
  },
  {
    time: 'Evening - 5 : 00 PM',
    title: '저녁빛이 머무는 시간',
    description: '저물어가는 햇살을 바라보며 하루의 여유를 즐깁니다.',
    image: '/images/day-evening-v3.webp',
    alt: '저녁 햇살이 비치는 바닷가 테이블에서 와인을 따르는 모습',
  },
  {
    time: 'Night - 9 : 00 PM',
    title: '고요하게 마무리하는 밤',
    description: '하루의 기억을 천천히 되새기며 편안한 쉼을 맞이합니다.',
    image: '/images/day-night.webp',
    alt: '밤하늘 아래 은은한 조명이 비추는 해안 휴식 공간',
  },
];

export default function Day() {
  const [dayIndex, setDayIndex] = useState(0);

  return (
    <section className={styles.day} aria-labelledby="day-heading">
      <div className={styles.dayStage}>
        <div className={styles.dayVisual}>
          {dayMoments.map((moment, index) => (
            <Image
              key={moment.time}
              className={`${styles.dayImage} ${dayIndex === index ? styles.dayImageActive : ''}`}
              src={moment.image}
              alt={dayIndex === index ? moment.alt : ''}
              aria-hidden={dayIndex !== index}
              width={1440}
              height={960}
              unoptimized
            />
          ))}
        </div>
        <div className={styles.dayHeading}>
          <h2 id="day-heading" lang="en">
            A Day at SOL MARE
          </h2>
        </div>
        <div className={styles.dayInner}>
          <div className={styles.dayLayout}>
            <div
              className={styles.dayTimes}
              role="group"
              aria-label="하루의 시간대 선택"
              style={{ '--day-index': dayIndex } as CSSProperties}
            >
              {dayMoments.map((moment, index) => (
                <button
                  key={moment.time}
                  type="button"
                  lang="en"
                  aria-pressed={dayIndex === index}
                  onClick={() => setDayIndex(index)}
                >
                  {moment.time}
                </button>
              ))}
              <span className={styles.dayIndicator} aria-hidden="true" />
            </div>
            <span className={styles.daySwipeHint} aria-hidden="true">
              좌우로 밀어 보기 <span>↔</span>
            </span>
            <div className={styles.dayContent}>
              <div className={styles.dayDetails}>
                <div aria-live="polite" aria-atomic="true">
                  <h3>{dayMoments[dayIndex].title}</h3>
                  <p>{dayMoments[dayIndex].description}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
