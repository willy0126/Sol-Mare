import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteChrome from '../../site-chrome';
import { formatWon, villas } from '../villas';
import { details, information } from './details';
import Gallery from './gallery';
import Reservation from './reservation';
import styles from './page.module.scss';

export function generateStaticParams() {
  return villas.map(({ id }) => ({ id }));
}

async function getVilla(params: PageProps<'/villas/[id]'>['params']) {
  const { id } = await params;
  const villa = villas.find((item) => item.id === id);
  if (!villa) notFound();
  return villa;
}

export async function generateMetadata({ params }: PageProps<'/villas/[id]'>) {
  const villa = await getVilla(params);
  return {
    title: `${villa.name} — ${villa.feature} | SOL MARE`,
    description: details[villa.id].introduction,
  };
}

function Arrow() {
  return (
    <svg
      width="44"
      height="20"
      viewBox="0 0 44 20"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path d="M1 10h41m-9-9 9 9-9 9" />
    </svg>
  );
}

export default async function VillaPage({ params }: PageProps<'/villas/[id]'>) {
  const villa = await getVilla(params);
  const detail = details[villa.id];
  const exterior = {
    src: villa.image,
    title: '외관',
    alt: villa.imageAlt,
    sizes: '(max-width: 767px) 200vw, 100vw',
  };
  const featurePhoto = detail.highlightPhoto;
  const facts = [
    ['실내 면적', `${villa.area}㎡`],
    ['투숙 인원', `${villa.minGuests}~${villa.maxGuests}인`],
    ['침실', `${villa.bedrooms}개`],
    ['침대', `킹 ${villa.kingBeds}개`],
    ['욕실', `${villa.bathrooms}개`],
  ];

  return (
    <SiteChrome lightHeader bookingHref={`/book?villa=${villa.id}`}>
      <main id="top" className={styles.page}>
        <header className={styles.hero}>
          <Image
            src={villa.image}
            alt={villa.imageAlt}
            fill
            sizes={exterior.sizes}
            loading="eager"
            fetchPriority="high"
          />
          <div className={styles.heroTitle} lang="en">
            <h1>{villa.name}</h1>
            <p>{villa.feature}</p>
          </div>
          <a className={styles.scroll} href="#details" aria-label="빌라 상세 정보로 이동">
            <Arrow />
          </a>
        </header>

        <section className={styles.intro} id="details" aria-labelledby="intro-title">
          <h2 id="intro-title" lang="en">
            {detail.title}
          </h2>
          <p>{detail.introduction}</p>
          <dl className={styles.facts} aria-label="객실 정보">
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Gallery photos={[...detail.photos, exterior]} />

        <section className={styles.highlight} aria-labelledby="feature-title">
          <div className={styles.portrait}>
            <Image
              src={featurePhoto.src}
              alt={featurePhoto.alt}
              width={1536}
              height={1024}
              sizes="(max-width: 767px) 115vw, 74vw"
            />
          </div>
          <div>
            <h2 id="feature-title" lang="en">
              {detail.highlight}
            </h2>
            <p>{detail.description}</p>
            <div className={styles.information}>
              {information.map(({ title, label, items }) => (
                <details key={title}>
                  <summary>
                    <span lang="en">{title}</span>
                    <span>{label}</span>
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 20 20"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M1 10h18" />
                      <path d="M10 1v18" />
                    </svg>
                  </summary>
                  <dl>
                    {title === 'Amenities' && (
                      <>
                        <div>
                          <dt>전망</dt>
                          <dd>{detail.view}</dd>
                        </div>
                        <div>
                          <dt>거실</dt>
                          <dd>{detail.living}</dd>
                        </div>
                        <div>
                          <dt>전용 공간</dt>
                          <dd>
                            {detail.terrace}
                            {detail.pool && ', 전용 수영장'}
                          </dd>
                        </div>
                      </>
                    )}
                    {items.map(([name, value]) => (
                      <div key={name}>
                        <dt>{name}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              ))}
            </div>
          </div>
        </section>

        <Reservation villa={villa} />

        <section className={styles.others} aria-labelledby="others-title">
          <h2 id="others-title" lang="en">
            Other Villas
          </h2>
          <Link className={styles.mapLink} href="/villas">
            빌라 전체 보기 <Arrow />
          </Link>
          {villas
            .filter((other) => other.id !== villa.id)
            .map((other) => (
              <Link key={other.id} className={styles.other} href={`/villas/${other.id}`}>
                <div>
                  <Image src={other.image} alt="" fill sizes="(max-width: 767px) 90vw, 44vw" />
                </div>
                <h3 lang="en">
                  {other.name} <Arrow />
                </h3>
                <p>
                  {details[other.id].view} · {other.minGuests}~{other.maxGuests}인 · 1박{' '}
                  {formatWon(other.nightlyRate)} (VAT 포함)
                </p>
              </Link>
            ))}
        </section>
      </main>
    </SiteChrome>
  );
}
