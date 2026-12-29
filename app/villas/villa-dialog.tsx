import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { formatWon, type Villa } from './villas';
import styles from './villas.module.scss';

type VillaDialogProps = {
  activeVilla: Villa | undefined;
  onClose: () => void;
};

export default function VillaDialog({ activeVilla, onClose }: VillaDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (activeVilla && dialog && !dialog.open) dialog.showModal();
  }, [activeVilla]);

  return (
    <dialog
      ref={dialogRef}
      id="villa-dialog"
      className={styles.villaDialog}
      aria-labelledby="villa-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {activeVilla && (
        <article
          className={`${styles.dialogContent} ${activeVilla.id === 'signature' ? styles.signatureDialog : ''}`}
        >
          <button
            type="button"
            className={styles.dialogClose}
            onClick={() => dialogRef.current?.close()}
            aria-label="빌라 소개 닫기"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path className={styles.closeOutline} d="M6 6l12 12M18 6L6 18" />
              <path className={styles.closeStroke} d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <div className={styles.dialogImage}>
            <Image
              src={activeVilla.image}
              alt={activeVilla.imageAlt}
              fill
              sizes="(max-width: 767px) 100vw, (min-width: 1100px) 1000px, 100vw"
            />
          </div>
          <div className={styles.dialogCopy}>
            <p className={styles.dialogFeature} lang="en">
              {activeVilla.feature}
            </p>
            <h2 id="villa-dialog-title" lang="en">
              {activeVilla.name}
            </h2>
            <p className={styles.dialogDescription}>{activeVilla.description}</p>
            <ul className={styles.dialogHighlights} aria-label="빌라의 주요 특징">
              {activeVilla.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
            <p className={styles.dialogFacts}>
              최대 {activeVilla.maxGuests}인 · {activeVilla.area}㎡ · 1박{' '}
              {formatWon(activeVilla.nightlyRate)} (VAT 포함)
            </p>
            <Link
              className={styles.discover}
              href={`/villas/${activeVilla.id}`}
              lang="en"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Discover More (opens in a new tab)"
            >
              Discover More
              <svg viewBox="0 0 36 16" aria-hidden="true">
                <path d="M0 8h34m-7-7 7 7-7 7" />
              </svg>
            </Link>
          </div>
        </article>
      )}
    </dialog>
  );
}
