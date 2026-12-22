import Image from 'next/image';
import { useEffect, useRef } from 'react';
import type { Villa } from './villas';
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
              sizes="(max-width: 767px) 100vw, 55vw"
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
          </div>
        </article>
      )}
    </dialog>
  );
}
