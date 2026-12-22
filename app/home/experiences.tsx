'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import styles from './experiences.module.scss';

const highlights = [
  {
    name: 'Coastline',
    description: '지중해의 아름다운 해안선을 따라 마주하는 자연의 여유',
    image: '/images/experience-coast.webp',
    alt: '푸른 지중해와 맞닿은 석회암 절벽과 해안길',
  },
  {
    name: 'Retreat',
    description: '프라이빗 빌라에서 온전히 나만의 속도로 누리는 휴식',
    image: '/images/experience-villa.webp',
    alt: '올리브나무와 바다가 보이는 석회암 빌라 테라스',
  },
  {
    name: 'Horizon',
    description: '수평선과 맞닿은 인피니티 풀에서 경험하는 깊은 평온',
    image: '/images/experience-pool.webp',
    alt: '수평선과 맞닿은 인피니티 풀과 밝은 석재 데크',
  },
  {
    name: 'Harmony',
    description: '섬세한 미식과 웰니스로 완성하는 몸과 마음의 균형',
    image: '/images/experience-dining.webp',
    alt: '바다를 바라보는 창가에 제철 음식이 차려진 테이블',
  },
];

export default function Experiences() {
  const [selected, setSelected] = useState(0);
  const experience = highlights[selected];
  const experiencesRef = useRef<HTMLElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const options = optionsRef.current;
    const indicator = indicatorRef.current;
    const active = options?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!options || !indicator || !active) return;

    const positionIndicator = () => {
      indicator.style.transform = `translateX(${active.offsetLeft}px) scaleX(${active.offsetWidth})`;
    };
    positionIndicator();
    const observer = new ResizeObserver(positionIndicator);
    observer.observe(options);
    options.querySelectorAll('button').forEach((button) => observer.observe(button));
    return () => observer.disconnect();
  }, [selected]);

  useEffect(() => {
    const section = experiencesRef.current;
    if (!section || !('IntersectionObserver' in window)) return;
    const heading = section.querySelector('h2');
    if (!heading) return;

    if (heading.getBoundingClientRect().top >= window.innerHeight) {
      section.dataset.reveal = 'pending';
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      section.dataset.reveal = 'visible';
      observer.disconnect();
    });
    observer.observe(heading);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="experiences" ref={experiencesRef} className={styles.experiences}>
      <h2 lang="en">Experiences</h2>
      <div className={styles.options} role="group" aria-label="리조트 경험 선택">
        <div ref={optionsRef} className={styles.optionsTrack}>
          {highlights.map((item, index) => (
            <button
              type="button"
              key={item.name}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              {item.name}
            </button>
          ))}
          <span ref={indicatorRef} className={styles.optionsIndicator} aria-hidden="true" />
        </div>
      </div>
      <div className={styles.feature}>
        <div className={styles.featureVisual}>
          {highlights.map((item, index) => (
            <Image
              key={item.image}
              className={`${styles.featureImage} ${index === selected ? styles.featureImageActive : ''}`}
              src={item.image}
              alt={index === selected ? item.alt : ''}
              aria-hidden={index !== selected}
              width={1440}
              height={960}
              unoptimized
            />
          ))}
        </div>
        <div className={styles.featureCopy} aria-live="polite">
          <h3>{experience.name}</h3>
          <p>{experience.description}</p>
        </div>
      </div>
    </section>
  );
}
