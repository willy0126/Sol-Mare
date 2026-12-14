'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import styles from './page.module.scss';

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

const heroSlides = [
  { image: '/images/hero-sunset.webp', description: '노을이 비치는 지중해 바다와 빌라 테라스' },
  { image: '/images/hero-lobby.webp', description: '바다가 보이는 리트리트 로비' },
  { image: '/images/hero-winter-pool.webp', description: '설산과 바다를 바라보며 인피니티 풀에서 쉬는 두 사람' },
  { image: '/images/hero-dining.webp', description: '눈 덮인 산과 바다가 보이는 레스토랑의 촛불 켜진 테이블' },
  { image: '/images/hero-chef-v2.webp', description: '흑백 주방에서 셰프가 붉은 베리 디저트를 플레이팅하는 모습' },
];

const dayMoments = [
  { time: 'Morning - 8 : 00 AM', title: '햇살과 함께 시작하는 아침', description: '바다를 바라보며 천천히 하루를 시작합니다.', image: '/images/day-morning-v2.webp', alt: '테라스 테이블에 놓인 빵과 오렌지 주스' },
  { time: 'Afternoon - 12 : 00 PM', title: '바다를 곁에 둔 오후', description: '물가와 해안의 풍경 속에서 나만의 속도로 머뭅니다.', image: '/images/day-afternoon-v3.webp', alt: '바다가 보이는 사우나에서 쉬는 두 사람' },
  { time: 'Evening - 5 : 00 PM', title: '저녁빛이 머무는 시간', description: '저물어가는 햇살을 바라보며 하루의 여유를 즐깁니다.', image: '/images/day-evening-v3.webp', alt: '저녁 햇살이 비치는 바닷가 테이블에서 와인을 따르는 모습' },
  { time: 'Night - 9 : 00 PM', title: '고요하게 마무리하는 밤', description: '하루의 기억을 천천히 되새기며 편안한 쉼을 맞이합니다.', image: '/images/day-night.webp', alt: '밤하늘 아래 은은한 조명이 비추는 해안 휴식 공간' },
];

export default function HomePage() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bookingNoticeOpen, setBookingNoticeOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  const experience = highlights[selected];
  const [heroIndex, setHeroIndex] = useState(0);
  const [dayIndex, setDayIndex] = useState(0);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const introductionRef = useRef<HTMLElement>(null);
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

  useEffect(() => {
    const introduction = introductionRef.current;
    if (!introduction || !('IntersectionObserver' in window)) return;

    const bounds = introduction.getBoundingClientRect();
    const threshold = bounds.height * 0.7 <= window.innerHeight
      ? 0.7
      : (window.innerHeight * 0.7) / bounds.height;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < threshold) return;
      introduction.dataset.reveal = 'visible';
      observer.disconnect();
    }, { threshold });

    const visibleHeight = Math.max(0, Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, 0));
    if (visibleHeight < bounds.height * threshold) {
      introduction.dataset.reveal = 'pending';
    }
    observer.observe(introduction);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 32);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', close);
    };
  }, [menuOpen]);

  return (
    <>
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
        <button ref={menuButtonRef} type="button" className={styles.menuButton} onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'} aria-expanded={menuOpen} aria-controls="site-menu">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <path d={menuOpen ? 'm5 5 14 14M19 5 5 19' : 'M3 6h18M3 12h18M3 18h18'} />
          </svg>
        </button>
        <a href="#top" className={styles.logo} lang="en" aria-label="SOL MARE, 홈으로" onClick={() => setMenuOpen(false)}>
          <svg className={styles.logoMark} viewBox="0 -7 320 85" aria-hidden="true">
            <text className={styles.logoName} x="160" y="35" textAnchor="middle" fontSize="28" letterSpacing="4.5">SOL MARE</text>
            <text className={styles.logoSubtitle} x="160" y="57" textAnchor="middle" fontSize="10" letterSpacing="2.2">PRIVATE RETREAT</text>
          </svg>
        </a>
        <button type="button" className={styles.headerBooking} lang="en" inert={menuOpen} onClick={() => setBookingNoticeOpen(true)}>Book</button>
      </header>
      <nav id="site-menu" className={`${styles.menu} ${menuOpen ? styles.menuOpen : ''}`} aria-label="사이트 메뉴" inert={!menuOpen}>
        <a href="#introduction" onClick={() => setMenuOpen(false)}>리트리트</a>
        <a href="#experiences" onClick={() => setMenuOpen(false)}>리조트의 경험</a>
      </nav>
      <main id="top" inert={menuOpen}>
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
            <button type="button" aria-label="이전 이미지" onClick={() => setHeroIndex((heroIndex + heroSlides.length - 1) % heroSlides.length)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
            </button>
            <span aria-live="polite" aria-atomic="true">{heroIndex + 1} / {heroSlides.length}</span>
            <button type="button" aria-label="다음 이미지" onClick={() => setHeroIndex((heroIndex + 1) % heroSlides.length)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
            </button>
          </div>
        </section>
        <section id="introduction" ref={introductionRef} className={styles.introduction}>
          <h1>SOL MARE <span>— Where the Sun Meets the Sea</span></h1>
          <p>지중해의 한적한 해안에 자리한 저희 <b>SOL MARE</b>는 소중한 분들에게<br></br>
          온전한 휴식과 편안함을, 특별한 경험을 제공하기 위해 마련된 프라이빗 공간입니다. <br></br><br></br>
          라틴어에서 착안한 저희 브랜드는 태양을 뜻하는 &apos;<b className={styles.nameEmphasis}>SOL</b>&apos; 과 바다를 뜻하는 &apos;<b className={styles.nameEmphasis}>MARE</b>&apos; 를 조합한 이름입니다.<br /><br />
          아침에는 파도 소리를 따라 천천히 하루를 시작하고, 햇살이 머무는 테라스에서 여유를 누려보세요.<br />
          바다를 마주한 수영장과 몸과 마음을 위한 웰니스 공간이 일상에서 벗어난 휴식을 선사합니다.<br />
          신선한 재료로 완성한 식사는 이곳에서의 시간을 더욱 풍요롭게 채워줍니다.</p>
          <p className={styles.introductionClosing}>SOL MARE에서 보내는 모든 순간이 오랫동안 간직하고 싶은 기억이 되기를 바랍니다.</p>
        </section>
        <section id="experiences" ref={experiencesRef} className={styles.experiences}>
          <h2 lang="en">Experiences</h2>
          <div className={styles.options} role="group" aria-label="리조트 경험 선택">
            <div ref={optionsRef} className={styles.optionsTrack}>
              {highlights.map((item, index) => <button type="button" key={item.name} aria-pressed={selected === index} onClick={() => setSelected(index)}>{item.name}</button>)}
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
        <section className={styles.day} aria-labelledby="day-heading">
          <div className={styles.dayStage}>
            <div className={styles.dayVisual}>
              {dayMoments.map((moment, index) => (
                <Image key={moment.time} className={`${styles.dayImage} ${dayIndex === index ? styles.dayImageActive : ''}`} src={moment.image} alt={dayIndex === index ? moment.alt : ''} aria-hidden={dayIndex !== index} width={1440} height={960} unoptimized />
              ))}
            </div>
            <div className={styles.dayHeading}>
              <h2 id="day-heading" lang="en">A Day at SOL MARE</h2>
            </div>
            <div className={styles.dayInner}>
            <div className={styles.dayLayout}>
              <div className={styles.dayTimes} role="group" aria-label="하루의 시간대 선택" style={{ '--day-index': dayIndex } as CSSProperties}>
                {dayMoments.map((moment, index) => (
                  <button key={moment.time} type="button" lang="en" aria-pressed={dayIndex === index} onClick={() => setDayIndex(index)}>
                    {moment.time}
                  </button>
                ))}
                <span className={styles.dayIndicator} aria-hidden="true" />
              </div>
              <span className={styles.daySwipeHint} aria-hidden="true">좌우로 밀어 보기 <span>↔</span></span>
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
        <section className={styles.villas} aria-labelledby="villas-heading">
          <div className={styles.villasVisual}>
            <Image src="/images/villas-aerial.webp" alt="지중해 해안의 독립형 빌라와 공용 수영장" width={1672} height={941} sizes="100vw" />
            <div className={styles.villasCopy}>
              <h2 id="villas-heading" lang="en">The Villas</h2>
              <p>독립된 빌라에서 고요히 쉬고, <br></br> 공용 공간에서 함께하는 여유를 나눕니다.</p>
            </div>
          </div>
        </section>
      </main>
      <footer className={styles.footer} inert={menuOpen}>
        <div className={styles.footerInner}>
          <div className={styles.footerGrid}>
            <div className={styles.footerBrand}>
              <a href="#top" className={styles.wordmark} lang="en">SOL MARE</a>
              <p lang="en">Between the Sun and the Sea.</p>
            </div>
            <div className={styles.footerColumn}>
              <h2 lang="en">Location</h2>
              <p lang="en">Via del Sole 18<br />07000 Costa di Mare<br />Sardinia, Italy</p>
              <p className={styles.footerNote} lang="en">Fictional address</p>
            </div>
            <div className={styles.footerColumn}>
              <h2 lang="en">Contact</h2>
              <a className={styles.githubLink} href="https://github.com/willy0126" target="_blank" rel="noopener noreferrer" aria-label="GitHub 프로필 (새 탭에서 열림)">
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path fill="currentColor" d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.62 1.22 3.26.94.1-.73.39-1.22.71-1.5-2.5-.28-5.12-1.25-5.12-5.56 0-1.23.44-2.24 1.16-3.03-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.16a10.77 10.77 0 0 1 5.65 0c2.15-1.46 3.1-1.16 3.1-1.16.61 1.55.23 2.7.11 2.98.72.79 1.16 1.8 1.16 3.03 0 4.32-2.63 5.27-5.13 5.55.4.35.76 1.02.76 2.08v3.09c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z" />
                </svg>
              </a>
              <a className={styles.sourceLink} href="https://github.com/willy0126/Sol-Mare" target="_blank" rel="noopener noreferrer" lang="en" aria-label="View source (opens in a new tab)">View source ↗</a>
            </div>
            <nav className={styles.footerColumn} aria-label="푸터 탐색">
              <h2 lang="en">Explore</h2>
              <a href="#introduction" lang="en">Introduction</a>
              <a href="#experiences" lang="en">Experiences</a>
              <a href="#day-heading" lang="en">A Day at SOL MARE</a>
              <a href="#villas-heading" lang="en">The Villas</a>
            </nav>
          </div>
          <div className={styles.footerBottom}>
            <p>이 사이트는 개인 포트폴리오를 위해 제작된 가상의 브랜드입니다.<br />실제 숙박 시설이나 예약 서비스가 아니며, 모든 이미지는 예시용으로만 사용되며 실제와는 관련이 없는 허구입니다.</p>
            <div className={styles.footerMeta}>
              <span lang="en">© 2026 SOL MARE</span>
              <a href="#top" lang="en">Back to top ↑</a>
            </div>
          </div>
        </div>
      </footer>
      <button type="button" className={`${styles.mobileBooking} ${scrolled ? styles.visible : ''}`} lang="en" tabIndex={scrolled ? 0 : -1} aria-hidden={!scrolled} inert={menuOpen} onClick={() => setBookingNoticeOpen(true)}>Book</button>
      {bookingNoticeOpen && (
        <div className={styles.bookingNotice} role="status">
          <p>예약 서비스는 준비 중입니다.</p>
          <button type="button" onClick={() => setBookingNoticeOpen(false)} aria-label="예약 안내 닫기">닫기</button>
        </div>
      )}
    </>
  );
}
