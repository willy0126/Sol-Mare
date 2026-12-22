export const villas = [
  {
    id: 'essential',
    image: '/images/villa-essential-v2.webp',
    imageAlt: '올리브 정원 속 작은 Essential 빌라와 테라스 시안',
    name: 'Essential',
    feature: 'Garden Terrace Villa',
    x: 60,
    y: 19,
    path: 'M929 152 L963 117 L1047 119 L1062 174 L1054 231 L987 241 L937 219 Z',
    description: '정원 속에서 가볍게 누리는 여유로운 휴식',
    highlights: ['가든 테라스', '아늑한 공간', '공용 수영장'],
  },
  {
    id: 'suite',
    image: '/images/villa-suite-v2.webp',
    imageAlt: '전용 수영장과 테라스가 보이는 Suite 빌라 사선 시안',
    name: 'Suite',
    feature: 'Private Pool Villa',
    x: 88,
    y: 75,
    path: 'M1354 705 L1404 671 L1451 637 L1522 641 L1578 662 L1567 742 L1516 786 L1400 796 L1351 756 Z',
    description: '온전히 나만의 속도로 쉬어가는 시간',
    highlights: ['전용 수영장', '프라이빗 테라스', '정원 전망'],
  },
  {
    id: 'signature',
    image: '/images/villa-signature-v3.webp',
    imageAlt: '바다에서 해안가의 넓은 Signature 빌라를 바라보는 시안',
    name: 'Signature',
    feature: 'Panoramic Ocean View Villa',
    x: 36,
    y: 21,
    path: 'M510 178 L557 121 L630 145 L698 183 L688 258 L624 282 L535 251 Z',
    description: '수평선과 함께 머무는 특별한 순간',
    highlights: ['파노라마 오션뷰', '해안가 위치', '넓은 테라스'],
  },
] as const;

export type Villa = (typeof villas)[number];
export type VillaId = Villa['id'];
