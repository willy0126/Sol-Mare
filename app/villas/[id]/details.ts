import type { VillaId } from '../villas';

export type Photo = { src: string; title: string; alt: string; sizes?: string };

function photo(name: string, title: string, alt: string): Photo {
  return { src: `/images/villas/${name}.webp`, title, alt };
}

type Detail = {
  title: string;
  introduction: string;
  highlight: string;
  highlightPhoto: Photo;
  description: string;
  view: string;
  terrace: string;
  living: string;
  pool: boolean;
  photos: Photo[];
};

const garden = photo(
  'essential-terrace',
  '가든 테라스',
  '올리브 나무를 바라보는 테라스의 의자와 티 테이블',
);
const pool = photo('suite-pool', '전용 수영장', '석재 테라스와 맞닿은 전용 수영장');
const coast = photo('signature-terrace', '오션뷰 테라스', '해안가에 자리한 테라스의 야외 라운지');

export const details: Record<VillaId, Detail> = {
  essential: {
    title: 'Quiet Moments in Nature',
    introduction:
      '올리브 나무 사이로 스며드는 햇살과 함께 하루를 시작합니다. 작은 테라스에 앉아 정원의 향기와 바람을 느끼며 오롯이 나에게 집중하는 시간을 보내세요.',
    highlight: 'Garden Terrace',
    highlightPhoto: garden,
    description:
      '침실 문을 열면 올리브 정원을 향한 작은 테라스가 이어집니다. 나무 그늘 아래 놓인 두 자리와 낮은 티 테이블은 혼자 책을 읽거나 둘이 차를 나누기에 좋습니다. 실내에는 휴식 공간과 레인 샤워를 갖춘 욕실이 있습니다.',
    view: '올리브 정원',
    terrace: '가든 테라스',
    living: '침실과 일체형',
    pool: false,
    photos: [
      photo('essential-bedroom', '침실', '올리브 정원을 향해 문이 열려 있는 침실'),
      photo('essential-bath', '욕실', '자연광이 드는 레인 샤워 공간'),
      garden,
      photo('essential-morning', '정원의 아침', '아침 햇살이 스며드는 올리브 정원의 돌길'),
    ],
  },
  suite: {
    title: 'A Private Escape for Two',
    introduction:
      '침실에서 테라스를 지나 수영장까지, 모든 공간이 자연스럽게 이어집니다. 누구의 방해도 받지 않는 정원에서 둘만의 여유로운 하루를 완성하세요.',
    highlight: 'Private Pool',
    highlightPhoto: pool,
    description:
      '올리브 나무에 둘러싸인 전용 수영장은 Suite에서만 만날 수 있습니다. 수영을 마치고 그늘진 야외 라운지에서 쉬거나, 독립된 거실과 다이닝 공간에서 오붓한 저녁을 즐겨보세요. 욕실에는 독립형 욕조와 레인 샤워가 있습니다.',
    view: '정원과 전용 수영장',
    terrace: '풀사이드 테라스',
    living: '독립형',
    pool: true,
    photos: [
      photo('suite-bedroom', '침실', '침대 옆으로 전용 수영장이 내다보이는 침실'),
      photo('suite-living', '거실과 다이닝', '테라스와 이어진 거실과 나무 식탁'),
      photo('suite-bath', '욕실', '올리브 나무가 보이는 창가의 독립형 욕조'),
      pool,
      photo('suite-night', '테라스의 저녁', '해가 진 뒤 수영장에 비치는 테라스의 조명'),
    ],
  },
  signature: {
    title: 'Where the Horizon Begins',
    introduction:
      '눈을 뜨는 순간부터 해가 저무는 시간까지, 끝없이 펼쳐지는 지중해를 마주합니다. 소중한 사람들과 함께하는 모든 순간이 특별한 기억으로 남습니다.',
    highlight: 'Panoramic Ocean View',
    highlightPhoto: coast,
    description:
      '해안 바위 너머로 수평선이 펼쳐지는 넓은 테라스에 야외 라운지가 있습니다. 두 개의 침실과 두 개의 욕실을 갖춰 각자의 시간을 보낼 수 있고, 독립된 거실과 큰 식탁에서는 가족이나 친구들과 함께 식사를 즐길 수 있습니다.',
    view: '파노라마 오션뷰',
    terrace: '대형 오션뷰 테라스',
    living: '독립형',
    pool: false,
    photos: [
      photo('signature-main', '메인 침실', '지중해를 마주하는 메인 침실'),
      photo('signature-second', '두 번째 침실', '정원을 향한 두 번째 침실과 킹사이즈 침대'),
      photo('signature-living', '거실과 다이닝', '바다를 향해 열린 거실과 넓은 식탁'),
      photo('signature-bath', '욕실', '바다가 내려다보이는 창 아래 독립형 욕조'),
      coast,
      photo('signature-sunset', '해 질 무렵', '해가 진 뒤 석양이 비치는 해안 바위와 바다'),
    ],
  },
};

export const information = [
  {
    title: 'Amenities',
    label: '편의시설',
    items: [
      ['침실', '프리미엄 침구, 암막 커튼, 옷장, 개인 금고'],
      ['욕실', '욕실 어메니티, 헤어드라이어, 가운, 슬리퍼, 타월'],
      ['음료', '커피 머신, 전기포트, 티 세트, 생수, 미니바'],
      ['가전 및 통신', '냉난방 시설, 무료 Wi-Fi, 스마트 TV, 블루투스 스피커'],
      ['야외', '전용 테라스, 야외 테이블과 의자'],
    ],
  },
  {
    title: 'Services',
    label: '서비스',
    items: [
      [
        '숙박비 포함',
        '매일 조식과 객실 정비, 웰컴 드링크, 공용 인피니티 풀, 피트니스 시설, 사우나, 주차',
      ],
      ['별도 요금', '스파 및 마사지, 프라이빗 다이닝, 공항 픽업 및 샌딩, 기념일 서비스, 룸서비스'],
    ],
  },
  {
    title: 'Stay Information',
    label: '이용 안내',
    items: [
      ['체크인', '15:00부터'],
      ['체크아웃', '11:00까지'],
      ['예약 단위', '빌라 한 동 전체, 최소 1박'],
      ['투숙 인원', '빌라별 최대 인원을 초과할 수 없습니다.'],
      ['이용 규정', '실내 금연, 반려동물 동반 불가'],
    ],
  },
];
