'use client';

import { useEffect, useState } from 'react';
import styles from './page.module.scss';

const highlights = [
  { name: '해안 풍경', description: '바다와 햇빛을 가까이에서 마주하는 조용한 시간' },
  { name: '프라이빗 빌라', description: '바다를 바라보며 나만의 속도로 머무는 공간' },
  { name: '인피니티 풀', description: '수평선과 이어지는 물가에서 즐기는 휴식' },
  { name: '웰니스와 다이닝', description: '몸과 마음을 돌보고 천천히 맛보는 시간' },
];

export default function HomePage() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 32);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menuOpen]);

  return (
    <>
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
        <button type="button" className={styles.menuButton} onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="site-menu">
          {menuOpen ? '닫기' : '메뉴'}
        </button>
        <a href="#top" className={styles.logo}>SOL MARE</a>
        <a href="#booking" className={styles.headerBooking}>예약하기</a>
      </header>
      {menuOpen && <nav id="site-menu" className={styles.menu} aria-label="사이트 메뉴">
        <a href="#introduction" onClick={() => setMenuOpen(false)}>리트리트</a>
        <a href="#experiences" onClick={() => setMenuOpen(false)}>리조트의 경험</a>
        <a href="#booking" onClick={() => setMenuOpen(false)}>예약</a>
      </nav>}
      <main id="top">
        <section className={styles.hero} aria-label="SOL MARE 해안 풍경">
          <div className={styles.heroImage} role="img" aria-label="노을이 비치는 지중해 바다와 빌라 테라스" />
          <a href="#introduction" className={styles.scrollArrow} aria-label="리트리트 소개로 이동">↓</a>
        </section>
        <section id="introduction" className={styles.introduction}>
          <h1>SOL MARE <span>— A quieter way to stay</span></h1>
          <p>지중해의 한적한 해안에 자리한 SOL MARE는 천천히 머물며 소중한 것에 다시 집중하는 곳입니다. 바다 위로 번지는 빛과 함께 눈을 뜨고, 프라이빗 빌라에서 고요함을 만끽하며, 하루를 자신만의 속도로 보내세요.</p>
        </section>
        <section id="experiences" className={styles.experiences}>
          <h2>SOL MARE의 경험</h2>
          <p>바다를 마주하는 쉼</p>
          <div className={styles.options} role="group" aria-label="리조트 경험 선택">
            {highlights.map((item, index) => <button type="button" key={item.name} aria-pressed={selected === index} onClick={() => setSelected(index)}>{item.name}</button>)}
          </div>
          <div className={styles.feature}>
            <div className={styles.placeholder} aria-hidden="true" />
            <div className={styles.featureCopy} aria-live="polite">
              <h3>{highlights[selected].name}</h3>
              <p>{highlights[selected].description}</p>
            </div>
          </div>
        </section>
        <section id="booking" className={styles.booking}>
          <h2>나만의 머무름을 찾아보세요</h2>
          <p>예약 서비스는 준비 중입니다.</p>
        </section>
      </main>
      <footer className={styles.footer}><a href="#top">SOL MARE</a><p>Between the Sun and the Sea.</p></footer>
      <a href="#booking" className={`${styles.mobileBooking} ${scrolled ? styles.visible : ''}`} tabIndex={scrolled ? 0 : -1} aria-hidden={!scrolled}>예약하기</a>
    </>
  );
}
