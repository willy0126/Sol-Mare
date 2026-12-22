'use client';

import { useState } from 'react';
import styles from './hero.module.scss';

const heroSlides = [
  { image: '/images/hero-sunset.webp', description: '노을이 비치는 지중해 바다와 빌라 테라스' },
  { image: '/images/hero-lobby.webp', description: '바다가 보이는 리트리트 로비' },
  {
    image: '/images/hero-winter-pool.webp',
    description: '설산과 바다를 바라보며 인피니티 풀에서 쉬는 두 사람',
  },
  {
    image: '/images/hero-dining.webp',
    description: '눈 덮인 산과 바다가 보이는 레스토랑의 촛불 켜진 테이블',
  },
  {
    image: '/images/hero-chef-v2.webp',
    description: '흑백 주방에서 셰프가 붉은 베리 디저트를 플레이팅하는 모습',
  },
];

export default function Hero() {
  const [heroIndex, setHeroIndex] = useState(0);

  return (
    <section className={styles.hero} aria-label="SOL MARE 풍경과 경험" aria-roledescription="캐러셀">
      {heroSlides.map((slide, index) => (
        <div
          key={slide.image}
          className={`${styles.heroImage} ${index === heroIndex ? styles.heroImageActive : ''}`}
          style={{ backgroundImage: `url("${slide.image}")` }}
          role="img"
          aria-label={slide.description}
          aria-hidden={index !== heroIndex}
        />
      ))}
      <div className={styles.heroControls} aria-label="이미지 선택">
        <button
          type="button"
          aria-label="이전 이미지"
          onClick={() => setHeroIndex((heroIndex + heroSlides.length - 1) % heroSlides.length)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19 12H5m6-6-6 6 6 6" />
          </svg>
        </button>
        <span aria-live="polite" aria-atomic="true">
          {heroIndex + 1} / {heroSlides.length}
        </span>
        <button
          type="button"
          aria-label="다음 이미지"
          onClick={() => setHeroIndex((heroIndex + 1) % heroSlides.length)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </button>
      </div>
    </section>
  );
}
