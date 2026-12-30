# SOL MARE

> Between the Sun and the Sea.

지중해의 가상 프라이빗 휴양지를 소개하는 웹 프로젝트다. 홈에서 체류 경험을 둘러보고, 항공 사진에서 빌라를 선택해 상세 정보와 사진을 확인한 뒤 체험 예약을 할 수 있다.

## 예약 동시성 제어

[예약 화면](app/book)에서 일정·인원·빌라 유형을 선택하면 개발 DB에 체험 예약을 저장한다. 실제 숙박과 결제는 발생하지 않는다. 이메일 인증을 통한 비회원 예약 조회는 [후속 작업](docs/RESERVATION.md#비회원-예약-조회)이다.

**같은 기간에 요청이 몰려도 남은 동만큼만 확정한다.** 최종 제출 시 PostgreSQL에서 재고와 금액을 다시 확인하고 중복을 차단한다. 같은 요청 ID로 재시도하면 기존 예약번호를 반환한다.

| Preview 동시 요청 | 회차별 확정 / 정상 마감 | 3회 중 가장 긴 p95 |
| ---: | ---: | ---: |
| 10명 | 2 / 8건 | 1.208초 |
| 50명 | 2 / 48건 | 1.202초 |
| 100명 | 2 / 98건 | 1.281초 |

k6로 제출한 총 480건에서 18건이 확정됐고 462건은 정상 마감됐다. 중복 저장과 서버 오류는 0건이었다. 한 요청을 5회 동시 제출한 별도 실험에서는 예약번호가 모두 같았고 DB에 한 건이 저장됐다. [설계·실측·측정 한계](docs/RESERVATION_CONCURRENCY.md)

동별로 반복 호출하던 예약을 한 번의 DB 호출로 합쳤다. Preview 10명 실험의 p95는 첫 측정 2.030초에서 개선 후 1.068~1.208초로 측정됐다. 마감된 사용자는 일정과 인원이 유지된 화면에서 다른 날짜나 빌라를 선택할 수 있다. [병목과 재검증](docs/RESERVATION_CONCURRENCY.md#preview에서-발견한-병목과-재검증) · [마감 화면과 검증 기록](docs/RESERVATION_CONCURRENCY.md#preview-마감-화면)

## 기술과 구조

- **웹** — Next.js App Router, TypeScript, SCSS Modules. [홈](app/home) · [빌라](app/villas) · [예약 화면](app/book)
- **데이터** — [Next.js API](app/api/reservations/route.ts)가 [Supabase PostgreSQL 함수](supabase/migrations)에 가용성 조회와 확정을 요청한다.
- **배포와 검증** — Vercel Production·Preview, GitHub Actions의 lint·타입 검사·빌드, k6·Playwright 기반 [예약 테스트](tests/concurrency). 개발과 Preview는 Supabase 개발 프로젝트의 별도 스키마를 사용한다. 공개용 DB는 추후 구성한다.

## 트러블슈팅

**모바일 화면 회전** — 390 × 844에서 844 × 390으로 회전하면 홈 소개 문구가 숨겨졌다. [소개 컴포넌트](app/home/introduction.tsx)가 처음 계산한 등장 기준을 유지한 것이 원인이었다. `resize`와 `ResizeObserver`로 크기 변화를 감지해 감시 기준을 다시 계산하고 브라우저의 `thresholds[0]`을 사용한다. 로컬 프로덕션 빌드와 Chrome에서 등장 경계·지연과 모션 감소 설정을 확인했다. 실제 기기 검증은 남아 있다.

## 실행

Node.js 24와 pnpm 11이 필요하다. 예약 API 사용 시 `.env.example`을 `.env.local`로 복사해 [개발 환경](docs/RESERVATION.md#개발-환경)을 설정한다.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm lint
pnpm typecheck
pnpm build
```

개발 서버 기본 주소는 `http://localhost:3000`이다.

## 프로젝트 문서

- **작업** — [규칙](AGENTS.md) · [로드맵](docs/ROADMAP.md)
- **설계** — [브랜드](docs/BRAND.md) · [디자인 원칙](docs/DESIGN.md) · [레퍼런스](docs/REFERENCE.md) · [사이트맵](docs/SITEMAP.md)
- **빌라와 예약** — [빌라 콘텐츠](docs/VILLA_DETAILS.md) · [예약 정책·조회 흐름](docs/RESERVATION.md) · [동시성 검증·재현](docs/RESERVATION_CONCURRENCY.md)
