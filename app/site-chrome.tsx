'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './site-chrome.module.scss';

export default function SiteChrome({
  children,
  lightHeader = false,
  reservationId,
}: {
  children: ReactNode;
  lightHeader?: boolean;
  reservationId?: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bookingNoticeOpen, setBookingNoticeOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  function openBooking() {
    if (reservationId) {
      const reservation = document.getElementById(reservationId);
      reservation?.focus({ preventScroll: true });
      reservation?.scrollIntoView({ block: 'start' });
    } else {
      setBookingNoticeOpen(true);
    }
  }

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 32);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousScrollbarGutter = document.documentElement.style.scrollbarGutter;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.scrollbarGutter = 'auto';
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.scrollbarGutter = previousScrollbarGutter;
      window.removeEventListener('keydown', close);
    };
  }, [menuOpen]);

  return (
    <>
      <header className={`${styles.header} ${scrolled || lightHeader ? styles.scrolled : ''}`}>
        <button
          ref={menuButtonRef}
          type="button"
          className={styles.menuButton}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
          aria-expanded={menuOpen}
          aria-controls="site-menu"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d={menuOpen ? 'm5 5 14 14M19 5 5 19' : 'M3 6h18M3 12h18M3 18h18'} />
          </svg>
        </button>
        <Link
          href="/#top"
          className={styles.logo}
          lang="en"
          aria-label="SOL MARE, 홈으로"
          onClick={() => setMenuOpen(false)}
        >
          <svg className={styles.logoMark} viewBox="0 -7 320 85" aria-hidden="true">
            <text
              className={styles.logoName}
              x="160"
              y="35"
              textAnchor="middle"
              fontSize="28"
              letterSpacing="4.5"
            >
              SOL MARE
            </text>
            <text
              className={styles.logoSubtitle}
              x="160"
              y="57"
              textAnchor="middle"
              fontSize="10"
              letterSpacing="2.2"
            >
              PRIVATE RETREAT
            </text>
          </svg>
        </Link>
        <button
          type="button"
          className={styles.headerBooking}
          lang="en"
          inert={menuOpen}
          onClick={openBooking}
        >
          Book
        </button>
      </header>
      <nav
        id="site-menu"
        className={`${styles.menu} ${menuOpen ? styles.menuOpen : ''}`}
        aria-label="사이트 메뉴"
        inert={!menuOpen}
      >
        <div className={styles.menuContent}>
          <div className={styles.menuGroup} lang="en">
            <Link className={styles.menuHeading} href="/villas" onClick={() => setMenuOpen(false)}>
              Villas
            </Link>
          </div>
          <div className={styles.menuGroup} lang="en">
            <Link
              className={styles.menuHeading}
              href="/#introduction"
              onClick={() => setMenuOpen(false)}
            >
              Retreats
            </Link>
            <ul className={styles.menuItems}>
              <li>Infinity Pool</li>
              <li>Sauna</li>
              <li>Gym</li>
              <li>Massage</li>
            </ul>
          </div>
          <div className={styles.menuGroup} lang="en">
            <Link className={styles.menuHeading} href="/#experiences" onClick={() => setMenuOpen(false)}>
              Experiences
            </Link>
            <ul className={styles.menuItems}>
              <li>Cuisine</li>
              <li>Summer</li>
              <li>Winter</li>
              <li>Photos</li>
            </ul>
          </div>
        </div>
      </nav>
      <div inert={menuOpen}>{children}</div>
      <footer className={styles.footer} inert={menuOpen}>
        <div className={styles.footerInner}>
          <div className={styles.footerGrid}>
            <div className={styles.footerBrand}>
              <Link href="/#top" className={styles.wordmark} lang="en">
                SOL MARE
              </Link>
              <p lang="en">Between the Sun and the Sea.</p>
            </div>
            <div className={styles.footerColumn}>
              <h2 lang="en">Location</h2>
              <p lang="en">
                Via del Sole 18
                <br />
                07000 Costa di Mare
                <br />
                Sardinia, Italy
              </p>
              <p className={styles.footerNote} lang="en">
                Fictional address
              </p>
            </div>
            <div className={styles.footerColumn}>
              <h2 lang="en">Contact</h2>
              <a
                className={styles.githubLink}
                href="https://github.com/willy0126"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub 프로필 (새 탭에서 열림)"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path
                    fill="currentColor"
                    d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.62 1.22 3.26.94.1-.73.39-1.22.71-1.5-2.5-.28-5.12-1.25-5.12-5.56 0-1.23.44-2.24 1.16-3.03-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.16a10.77 10.77 0 0 1 5.65 0c2.15-1.46 3.1-1.16 3.1-1.16.61 1.55.23 2.7.11 2.98.72.79 1.16 1.8 1.16 3.03 0 4.32-2.63 5.27-5.13 5.55.4.35.76 1.02.76 2.08v3.09c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z"
                  />
                </svg>
              </a>
              <a
                className={styles.sourceLink}
                href="https://github.com/willy0126/Sol-Mare"
                target="_blank"
                rel="noopener noreferrer"
                lang="en"
                aria-label="View source (opens in a new tab)"
              >
                View source ↗
              </a>
            </div>
            <nav className={styles.footerColumn} aria-label="푸터 탐색">
              <h2 lang="en">Explore</h2>
              <Link href="/#introduction" lang="en">
                Introduction
              </Link>
              <Link href="/#experiences" lang="en">
                Experiences
              </Link>
              <Link href="/#day-heading" lang="en">
                A Day at SOL MARE
              </Link>
              <Link href="/#villas-heading" lang="en">
                The Villas
              </Link>
            </nav>
          </div>
          <div className={styles.footerBottom}>
            <p>
              이 사이트는 개인 포트폴리오를 위해 제작된 가상의 브랜드입니다.
              <br />
              실제 숙박 시설이나 예약 서비스가 아니며, 모든 이미지는 예시용으로만 사용되며 실제와는
              관련이 없는 허구입니다.
            </p>
            <div className={styles.footerMeta}>
              <span lang="en">© 2026 SOL MARE</span>
              <a href="#top" lang="en">
                Back to top ↑
              </a>
            </div>
          </div>
        </div>
      </footer>
      <button
        type="button"
        className={`${styles.mobileBooking} ${scrolled ? styles.visible : ''}`}
        lang="en"
        tabIndex={scrolled ? 0 : -1}
        aria-hidden={!scrolled}
        inert={menuOpen}
        onClick={openBooking}
      >
        Book
      </button>
      {bookingNoticeOpen && (
        <div className={styles.bookingNotice} role="status">
          <p>예약 서비스는 준비 중입니다.</p>
          <button type="button" onClick={() => setBookingNoticeOpen(false)} aria-label="예약 안내 닫기">
            닫기
          </button>
        </div>
      )}
    </>
  );
}
