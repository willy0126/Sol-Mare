'use client';

import Image from 'next/image';
import { useState } from 'react';
import SiteChrome from '../site-chrome';
import styles from './villas.module.scss';
import { villas, type VillaId } from './villas';
import VillaHighlights from './villa-highlights';
import VillaDialog from './villa-dialog';

export default function VillasPage() {
  const [hovered, setHovered] = useState<VillaId | null>(null);
  const [selected, setSelected] = useState<VillaId | null>(null);
  const [dismissedFocus, setDismissedFocus] = useState<VillaId | null>(null);
  const activeVilla = villas.find((villa) => villa.id === selected);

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
              <Image
                className={styles.mutedImage}
                src="/images/villas-aerial.webp"
                alt="바다와 나무로 둘러싸인 독립형 빌라와 공용 수영장의 항공 사진"
                fill
                sizes="(max-width: 800px) 950px, 100vw"
                priority
              />
              <VillaHighlights hovered={hovered} />
              <div className={styles.intro}>
                <h1 id="villas-title" lang="en">
                  The Villas
                </h1>
                <p>바다와 자연 사이, SOL MARE의 빌라를 둘러보세요</p>
                <p className={styles.instruction}>사진 속 빌라를 선택해 자세히 살펴보세요</p>
                <p className={styles.mobileHint}>사진을 좌우로 움직여 둘러보세요</p>
              </div>
              {villas.map((villa) => (
                <div
                  key={villa.id}
                  data-villa-point
                  className={styles.point}
                  style={{ left: `${villa.x}%`, top: `${villa.y}%` }}
                >
                  <button
                    type="button"
                    className={`${styles.marker} ${dismissedFocus === villa.id ? styles.dismissedFocus : ''}`}
                    onKeyDown={(event) => {
                      if (event.key !== 'Escape') setDismissedFocus(null);
                    }}
                    onMouseEnter={() => setHovered(villa.id)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(villa.id)}
                    onBlur={() => {
                      setHovered(null);
                      setDismissedFocus(null);
                    }}
                    onClick={() => setSelected(selected === villa.id ? null : villa.id)}
                    aria-label={`${villa.name} 빌라 ${selected === villa.id ? '닫기' : '살펴보기'}`}
                    aria-haspopup="dialog"
                    aria-controls="villa-dialog"
                  >
                    <span className={styles.touchMarker} aria-hidden="true">
                      {selected === villa.id ? '−' : '+'}
                    </span>
                    <span className={styles.hoverLabel} aria-hidden="true">
                      <span>{villa.name}</span>
                      <span>{villa.feature}</span>
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
        <VillaDialog activeVilla={activeVilla} onClose={closeDialog} />
      </main>
    </SiteChrome>
  );
}
