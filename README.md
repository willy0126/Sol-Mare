# SOL MARE

> Between the Sun and the Sea.

SOL MARE는 프론트엔드 개발자 포트폴리오를 위해 기획한 가상의 프리미엄 휴양지 웹사이트다. 지중해 연안의 프라이빗 리트리트를 배경으로, 자연의 흐름 속에서 되찾는 나만의 시간을 이미지와 에디토리얼 레이아웃, 절제된 인터랙션으로 전달한다.

첫 버전의 핵심 기능은 객실 가용성 조회와 예약이다. 확정된 예약은 데이터베이스에 저장하고, 이후 방문자의 가용성 조회에 반영한다. 현재는 기획 단계이며, 구체적인 페이지 구성과 예약 정책은 추후 결정한다.

## 기술 스택과 배포

- 웹 앱과 예약 API는 Next.js(App Router)와 TypeScript로 구현하고, 화면 스타일에 SCSS Modules를 사용한다.
- 웹 앱은 Vercel에 배포하고, 객실과 예약 데이터는 Supabase PostgreSQL에 저장한다.
- 구현 순서와 배포 환경 구성은 [프로젝트 로드맵](docs/ROADMAP.md)에서 확인한다.

## 로컬 개발

Node.js 24와 pnpm 11을 사용한다.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

개발 서버의 기본 주소는 `http://localhost:3000`이다. `pnpm lint`, `pnpm typecheck`, `pnpm build`로 변경을 검증한다.

## 프로젝트 문서

- [작업 규칙](AGENTS.md)
- [브랜드와 공간 세계관](docs/BRAND.md)
- [디자인 원칙](docs/DESIGN.md)
- [Alpen Tesitin 레퍼런스 분석](docs/REFERENCE.md)
- [사이트 구조와 탐색 흐름 초안](docs/SITEMAP.md)
- [프로젝트 로드맵](docs/ROADMAP.md)
