'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import SiteChrome from '../site-chrome';
import styles from './villas.module.scss';


const villas = [
  { id: 'essential', image: '/images/villa-essential-v2.webp', imageAlt: '올리브 정원 속 작은 Essential 빌라와 테라스 시안', name: 'Essential', feature: 'Garden Terrace Villa', x: 60, y: 19, description: '정원 속에서 가볍게 누리는 여유로운 휴식', highlights: ['가든 테라스', '아늑한 공간', '공용 수영장'] },
  { id: 'suite', image: '/images/villa-suite-v2.webp', imageAlt: '전용 수영장과 테라스가 보이는 Suite 빌라 사선 시안', name: 'Suite', feature: 'Private Pool Villa', x: 88, y: 75, description: '온전히 나만의 속도로 쉬어가는 시간', highlights: ['전용 수영장', '프라이빗 테라스', '정원 전망'] },
  { id: 'signature', image: '/images/villa-signature-v3.webp', imageAlt: '바다에서 해안가의 넓은 Signature 빌라를 바라보는 시안', name: 'Signature', feature: 'Panoramic Ocean View Villa', x: 36, y: 21, description: '수평선과 함께 머무는 특별한 순간', highlights: ['파노라마 오션뷰', '해안가 위치', '넓은 테라스'] },
] as const;

export default function VillasPage() {
  const [hovered, setHovered] = useState<(typeof villas)[number]['id'] | null>(null);
  const [selected, setSelected] = useState<(typeof villas)[number]['id'] | null>(null);
  const [dismissedFocus, setDismissedFocus] = useState<(typeof villas)[number]['id'] | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const activeVilla = villas.find((villa) => villa.id === selected);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (selected && dialog && !dialog.open) dialog.showModal();
  }, [selected]);

  const closeDialog = () => {
    if (selected) setDismissedFocus(selected);
    setSelected(null);
  };

  return (
    <SiteChrome lightHeader>
      <main id="top" className={styles.page}>
        <section className={styles.explore} aria-labelledby="villas-title">
          <div className={styles.mapScroll} tabIndex={0} aria-label="빌라 항공 사진, 좌우로 스크롤 가능">
            <div className={styles.map}>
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
          <p>바다와 자연 사이, SOL MARE의 빌라를 둘러보세요</p>
          <p className={styles.instruction}>사진 속 빌라를 선택해 자세히 살펴보세요</p>
                <p className={styles.mobileHint}>사진을 좌우로 움직여 둘러보세요</p>
              </div>
              {villas.map((villa) => (
                <div key={villa.id} data-villa-point className={styles.point} style={{ left: `${villa.x}%`, top: `${villa.y}%` }}>
                  <button type="button" className={`${styles.marker} ${dismissedFocus === villa.id ? styles.dismissedFocus : ''}`} onKeyDown={(event) => { if (event.key !== 'Escape') setDismissedFocus(null); }} onMouseEnter={() => setHovered(villa.id)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(villa.id)} onBlur={() => { setHovered(null); setDismissedFocus(null); }} onClick={() => setSelected(selected === villa.id ? null : villa.id)} aria-label={`${villa.name} 빌라 ${selected === villa.id ? '닫기' : '살펴보기'}`} aria-haspopup="dialog" aria-controls="villa-dialog">
                    <span className={styles.touchMarker} aria-hidden="true">{selected === villa.id ? '−' : '+'}</span>
                    <span className={styles.hoverLabel} aria-hidden="true"><span>{villa.name}</span><span>{villa.feature}</span></span>
                  </button>

                </div>
              ))}
            </div>
          </div>
        </section>
        <dialog ref={dialogRef} id="villa-dialog" className={styles.villaDialog} aria-labelledby="villa-dialog-title" onClose={closeDialog} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
          {activeVilla && <article className={`${styles.dialogContent} ${activeVilla.id === 'signature' ? styles.signatureDialog : ''}`}>
            <button type="button" className={styles.dialogClose} onClick={() => dialogRef.current?.close()} aria-label="빌라 소개 닫기"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path className={styles.closeOutline} d="M6 6l12 12M18 6L6 18" /><path className={styles.closeStroke} d="M6 6l12 12M18 6L6 18" /></svg></button>
            <div className={styles.dialogImage}>
              <Image src={activeVilla.image} alt={activeVilla.imageAlt} fill sizes="(max-width: 767px) 100vw, 55vw" />
            </div>
            <div className={styles.dialogCopy}>
              <p className={styles.dialogFeature} lang="en">{activeVilla.feature}</p>
              <h2 id="villa-dialog-title" lang="en">{activeVilla.name}</h2>
              <p className={styles.dialogDescription}>{activeVilla.description}</p>
              <ul className={styles.dialogHighlights} aria-label="빌라의 주요 특징">{activeVilla.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
            </div>
          </article>}
        </dialog>
      </main>
    </SiteChrome>
  );
}
