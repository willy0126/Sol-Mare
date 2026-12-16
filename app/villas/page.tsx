'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import SiteChrome from '../site-chrome';
import styles from './villas.module.scss';


const villas = [
  { id: 'essential', name: 'Essential', feature: 'Garden Terrace Villa', x: 60, y: 19, align: 'left' },
  { id: 'suite', name: 'Suite', feature: 'Private Pool Villa', x: 88, y: 75, align: 'right' },
  { id: 'signature', name: 'Signature', feature: 'Panoramic Ocean View Villa', x: 36, y: 21, align: 'left' },
] as const;

export default function VillasPage() {
  const [hovered, setHovered] = useState<(typeof villas)[number]['id'] | null>(null);
  const [selected, setSelected] = useState<(typeof villas)[number]['id'] | null>(null);
  const [dismissedFocus, setDismissedFocus] = useState<(typeof villas)[number]['id'] | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selected) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && mapRef.current?.contains(target) && target.closest('[data-villa-point]')) return;
      setSelected(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDismissedFocus(selected);
        setSelected(null);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [selected]);

  return (
    <SiteChrome lightHeader>
      <main id="top" className={styles.page}>
        <section className={styles.explore} aria-labelledby="villas-title">
          <div className={styles.mapScroll} tabIndex={0} aria-label="빌라 항공 사진, 좌우로 스크롤 가능">
            <div ref={mapRef} className={styles.map}>
              <Image className={styles.mutedImage} src="/images/villas-aerial.webp" alt="바다와 나무로 둘러싸인 독립형 빌라와 공용 수영장의 항공 사진" fill sizes="(max-width: 800px) 950px, 100vw" priority />
              <svg className={styles.colorHighlights} viewBox="0 0 1672 941" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <defs>
                  <filter id="villa-feather"><feGaussianBlur stdDeviation="16" /></filter>
                  <mask id="essential-highlight" maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941"><path fill="white" filter="url(#villa-feather)" d="M929 152 L963 117 L1047 119 L1062 174 L1054 231 L987 241 L937 219 Z" /></mask>
                  <mask id="suite-highlight" maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941"><path fill="white" filter="url(#villa-feather)" d="M1354 705 L1404 671 L1451 637 L1522 641 L1578 662 L1567 742 L1516 786 L1400 796 L1351 756 Z" /></mask>
                  <mask id="signature-highlight" maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941"><path fill="white" filter="url(#villa-feather)" d="M510 178 L557 121 L630 145 L698 183 L688 258 L624 282 L535 251 Z" /></mask>
                  <mask id="villa-color-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941">
                    <g fill="white" filter="url(#villa-feather)">
                      <path d="M510 178 L557 121 L630 145 L698 183 L688 258 L624 282 L535 251 Z" />
                      <path d="M929 152 L963 117 L1047 119 L1062 174 L1054 231 L987 241 L937 219 Z" />
                      <path d="M1354 705 L1404 671 L1451 637 L1522 641 L1578 662 L1567 742 L1516 786 L1400 796 L1351 756 Z" />
                    </g>
                  </mask>
                </defs>
                <image href="/images/villas-aerial.webp" width="1672" height="941" mask="url(#villa-color-mask)" />
                {villas.map((villa) => <image key={villa.id} className={styles.hoverHighlight} href="/images/villas-aerial.webp" width="1672" height="941" mask={`url(#${villa.id}-highlight)`} opacity={hovered === villa.id ? 1 : 0} />)}
              </svg>
              <div className={styles.intro}>
          <h1 id="villas-title" lang="en">The Villas</h1>
          <p>바다와 자연 사이, SOL MARE의 빌라를 둘러보세요.</p>
          <p className={styles.instruction}>사진 속 빌라를 선택해 자세히 살펴보세요.</p>
                <p className={styles.mobileHint}>사진을 좌우로 움직여 둘러보세요.</p>
              </div>
              {villas.map((villa) => (
                <div key={villa.id} data-villa-point className={styles.point} style={{ left: `${villa.x}%`, top: `${villa.y}%` }}>
                  <button type="button" className={`${styles.marker} ${dismissedFocus === villa.id ? styles.dismissedFocus : ''}`} onKeyDown={(event) => { if (event.key !== 'Escape') setDismissedFocus(null); }} onMouseEnter={() => setHovered(villa.id)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(villa.id)} onBlur={() => { setHovered(null); setDismissedFocus(null); }} onClick={() => setSelected(selected === villa.id ? null : villa.id)} aria-label={`${villa.name} 빌라 ${selected === villa.id ? '닫기' : '살펴보기'}`} aria-expanded={selected === villa.id} aria-controls={`villa-${villa.id}`}>
                    <span className={styles.touchMarker} aria-hidden="true">{selected === villa.id ? '−' : '+'}</span>
                    <span className={styles.hoverLabel} aria-hidden="true"><span>{villa.name}</span><span>{villa.feature}</span></span>
                  </button>
                  <div id={`villa-${villa.id}`} className={`${styles.popup} ${villa.align === 'right' ? styles.popupRight : ''}`} hidden={selected !== villa.id} lang="en">
                    <strong>{villa.name}</strong>
                    <span>{villa.feature}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
