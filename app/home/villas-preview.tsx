import Image from 'next/image';
import Link from 'next/link';
import styles from './villas-preview.module.scss';

export default function VillasPreview() {
  return (
    <section className={styles.villas} aria-labelledby="villas-heading">
      <div className={styles.villasVisual}>
        <Image
          src="/images/villas-aerial.webp"
          alt="지중해 해안의 독립형 빌라와 공용 수영장"
          width={1672}
          height={941}
          sizes="100vw"
        />
        <div className={styles.villasCopy}>
          <h2 id="villas-heading" lang="en">
            The Villas
          </h2>
          <p>
            독립된 빌라에서 고요히 쉬고, <br></br> 공용 공간에서 함께하는 여유를 나눕니다.
          </p>
          <Link className={styles.villasLink} href="/villas">
            빌라 둘러보기 <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
