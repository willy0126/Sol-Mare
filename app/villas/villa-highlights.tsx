import { villas, type VillaId } from './villas';
import styles from './villas.module.scss';

export default function VillaHighlights({ hovered }: { hovered: VillaId | null }) {
  return (
    <svg
      className={styles.colorHighlights}
      viewBox="0 0 1672 941"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id="villa-feather">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        {villas.map(({ id, path }) => (
          <mask
            key={id}
            id={`${id}-highlight`}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1672"
            height="941"
          >
            <path fill="white" filter="url(#villa-feather)" d={path} />
          </mask>
        ))}
        <mask id="villa-color-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941">
          <g fill="white" filter="url(#villa-feather)">
            {villas.map(({ id, path }) => (
              <path key={id} d={path} />
            ))}
          </g>
        </mask>
      </defs>
      <image href="/images/villas-aerial.webp" width="1672" height="941" mask="url(#villa-color-mask)" />
      {villas.map((villa) => (
        <image
          key={villa.id}
          className={styles.hoverHighlight}
          href="/images/villas-aerial.webp"
          width="1672"
          height="941"
          mask={`url(#${villa.id}-highlight)`}
          opacity={hovered === villa.id ? 1 : 0}
        />
      ))}
    </svg>
  );
}
