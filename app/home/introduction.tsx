'use client';

import { useEffect, useRef } from 'react';
import styles from './introduction.module.scss';

export default function Introduction() {
  const introductionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const introduction = introductionRef.current;
    if (!introduction || !('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;

    let observer: IntersectionObserver | undefined;
    let currentThreshold: number | undefined;

    function stopObserving() {
      observer?.disconnect();
      observer = undefined;
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateThreshold);
    }

    const reveal = () => {
      introduction.dataset.reveal = 'visible';
      stopObserving();
    };

    const updateThreshold = () => {
      if (introduction.dataset.reveal === 'visible') return;

      const { top, bottom, height } = introduction.getBoundingClientRect();
      if (!height || !window.innerHeight) return;

      const requiredHeight = Math.min(height, window.innerHeight) * 0.7;
      const visibleHeight = Math.min(bottom, window.innerHeight) - Math.max(top, 0);
      if (visibleHeight >= requiredHeight) return reveal();

      const threshold = requiredHeight / height;
      if (threshold === currentThreshold) return;
      currentThreshold = threshold;
      introduction.dataset.reveal = 'pending';
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries, source) => {
          if (source !== observer) return;
          // Use the browser's rounded threshold at the exact crossing.
          if (entries.some((entry) => entry.intersectionRatio >= source.thresholds[0])) reveal();
        },
        { threshold },
      );
      observer.observe(introduction);
    };

    const resizeObserver = new ResizeObserver(updateThreshold);
    window.addEventListener('resize', updateThreshold);
    resizeObserver.observe(introduction, { box: 'border-box' });
    updateThreshold();

    return stopObserving;
  }, []);

  return (
    <section id="introduction" ref={introductionRef} className={styles.introduction}>
      <h1>
        SOL MARE <span>— Where the Sun Meets the Sea</span>
      </h1>
      <p>
        지중해의 한적한 해안에 자리한 저희 <b>SOL MARE</b>는 소중한 분들에게<br></br>
        온전한 휴식과 편안함을, 특별한 경험을 제공하기 위해 마련된 프라이빗 공간입니다. <br></br>
        <br></br>
        라틴어에서 착안한 저희 브랜드는 태양을 뜻하는 &apos;<b className={styles.nameEmphasis}>SOL</b>
        &apos; 과 바다를 뜻하는 &apos;<b className={styles.nameEmphasis}>MARE</b>&apos; 를 조합한
        이름입니다.
        <br />
        <br />
        아침에는 파도 소리를 따라 천천히 하루를 시작하고, 햇살이 머무는 테라스에서 여유를 누려보세요.
        <br />
        바다를 마주한 수영장과 몸과 마음을 위한 웰니스 공간이 일상에서 벗어난 휴식을 선사합니다.
        <br />
        신선한 재료로 완성한 식사는 이곳에서의 시간을 더욱 풍요롭게 채워줍니다.
      </p>
      <p className={styles.introductionClosing}>
        SOL MARE에서 보내는 모든 순간이 오랫동안 간직하고 싶은 기억이 되기를 바랍니다.
      </p>
    </section>
  );
}
