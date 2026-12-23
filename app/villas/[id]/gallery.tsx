'use client';

import Image from 'next/image';
import { useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import type { Photo } from './details';
import styles from './gallery.module.scss';

const imageSizes = '(max-width: 767px) 115vw, 70vw';

export default function Gallery({ photos }: { photos: Photo[] }) {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const current = photos[index];
  const previous = photos[(index + photos.length - 1) % photos.length];
  const next = photos[(index + 1) % photos.length];

  function move(step: number) {
    setIndex((i) => (i + step + photos.length) % photos.length);
  }

  function navigate(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  const swipe = {
    onTouchStart(event: TouchEvent) {
      const touch = event.touches[0];
      start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
    },
    onTouchEnd(event: TouchEvent) {
      if (!start.current) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.current.x;
      const dy = touch.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? -1 : 1);
    },
  };

  const controls = (
    <div className={styles.controls}>
      <p aria-live="polite" aria-atomic="true">
        <span>
          {String(index + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
        </span>
        {current.title}
      </p>
      <button type="button" onClick={() => move(-1)} aria-label="이전 사진">
        <svg viewBox="0 0 36 18" aria-hidden="true">
          <path d="M35 9H1m8-8L1 9l8 8" />
        </svg>
      </button>
      <button type="button" onClick={() => move(1)} aria-label="다음 사진">
        <svg viewBox="0 0 36 18" aria-hidden="true">
          <path d="M1 9h34m-8-8 8 8-8 8" />
        </svg>
      </button>
    </div>
  );

  return (
    <section
      className={styles.gallery}
      aria-label="빌라 사진"
      aria-roledescription="캐러셀"
      onKeyDown={navigate}
    >
      <div className={styles.photos} {...swipe}>
        <button
          type="button"
          className={styles.main}
          aria-label={`${current.title} 사진 확대`}
          aria-haspopup="dialog"
          onClick={() => {
            setExpanded(true);
            dialog.current?.showModal();
          }}
        >
          {[previous, current, next].map((photo) => (
            <Image
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              aria-hidden={photo !== current}
              fill
              sizes={photo.sizes ?? imageSizes}
            />
          ))}
          <svg className={styles.expand} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 10V3h7m4 0h7v7m0 4v7h-7m-4 0H3v-7" />
          </svg>
        </button>
        <button
          type="button"
          className={styles.peek}
          onClick={() => move(1)}
          aria-label={`${next.title} 사진 보기`}
        >
          <Image key={next.src} src={next.src} alt="" fill sizes={next.sizes ?? imageSizes} />
        </button>
      </div>
      {controls}
      <dialog
        className={styles.lightbox}
        ref={dialog}
        aria-label="빌라 사진 확대"
        onClose={() => setExpanded(false)}
      >
        <button
          className={styles.close}
          type="button"
          aria-label="확대 보기 닫기"
          onClick={() => dialog.current?.close()}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m3 3 18 18M3 21 21 3" />
          </svg>
        </button>
        {expanded && (
          <div className={styles.full} {...swipe}>
            <Image key={current.src} src={current.src} alt={current.alt} fill sizes="100vw" />
          </div>
        )}
        {controls}
      </dialog>
    </section>
  );
}
