# SOL MARE

> Between the Sun and the Sea.

SOL MARE는 지중해의 가상 프리미엄 휴양지를 주제로 한 웹 프로젝트이다. 브랜드 소개부터 빌라 탐색, 예약까지의 흐름을 구현했다.

- **예약 범위** — Supabase 개발 DB에 체험 예약을 저장한다. 실제 숙박과 결제는 발생하지 않는다.
- **후속 작업** — 예약 조회를 위한 이메일 인증과 예약 취소 기능은 아직 구현하지 않았다.

<!-- TODO: 여기에 메인 화면 GIF 추가 -->

## 핵심 기능

### 예약 동시성 제어

마지막 빌라에 요청이 몰려도 중복 예약이 발생하지 않도록, 최종 제출 시 DB에서 가용성을 다시 확인하고 빈 동을 배정한다.

- **중복 예약 방지** — PostgreSQL 배제 제약으로 같은 동의 확정 숙박 기간이 겹치는 것을 차단한다.
- **재시도 처리** — 같은 요청 ID로 다시 제출하면 기존 예약번호를 반환해 재고가 중복 차감되지 않도록 한다.
- **성능 개선** — 동별로 호출하던 예약 처리를 한 번의 DB 호출로 통합했다. Preview 10명 테스트의 P95는 첫 측정 2.030초에서 개선 후 1.068~1.208초로 측정됐다.

k6를 사용해 Preview에서 각 규모별로 3회씩 동시 예약을 실행했다.

| 동시 요청 | 회차별 예약 확정 | 회차별 정상 마감 | 가장 긴 회차별 P95 |
| ---: | ---: | ---: | ---: |
| 10명 | 2건 | 8건 | 1.208초 |
| 50명 | 2건 | 48건 | 1.202초 |
| 100명 | 2건 | 98건 | 1.281초 |

- **정합성** — 총 480건 중 18건이 확정되고 462건이 정상 마감됐다. 테스트 범위에서 중복 저장과 서버 오류는 발생하지 않았다.
- **멱등성** — 동일 요청을 5회 동시에 제출한 별도 실험에서 같은 예약번호를 반환했고 DB에는 1건만 저장됐다.
- **측정 한계** — 개선 전 성능 측정은 1회다. 측정값은 해당 Preview 환경의 단기 실험 결과다.

[동시성 제어 설계와 테스트 결과 자세히 보기](docs/RESERVATION_CONCURRENCY.md)

<details>
<summary>Preview 마감 안내 화면과 검증 결과</summary>

Essential 2동을 두고 브라우저 세 세션에서 동시에 예약을 제출했다. 데스크톱과 모바일 화면 크기에서 각각 1회 실행해, 매회 2건이 확정되고 1건은 `409 unavailable`을 받았다.

마감된 사용자는 날짜와 인원이 유지된 숙박 일정 단계로 돌아간다. 같은 일정으로 다시 조회하면 Essential은 예약 마감으로 표시되고, 여유가 있는 Suite를 선택할 수 있다.

![마감 안내가 표시되고 선택한 숙박 날짜와 인원이 유지된 데스크톱 예약 화면](docs/evidence/preview-sold-out-desktop.png)

Supabase의 `booking_preview`에는 회차마다 확정 2건이 저장됐다. 실패 요청으로 저장된 행은 0건이었고, 테스트 데이터를 정리한 뒤 기존 재고가 복구된 것을 확인했다.

```json
[
  {
    "view": "desktop",
    "viewport": {
      "width": 1440,
      "height": 960
    },
    "arrival": "2027-01-06",
    "departure": "2027-01-08",
    "attemptCodes": [
      200,
      200,
      409
    ],
    "submittedWithinMs": 1,
    "error": "unavailable",
    "notice": "선택한 빌라가 마감되었습니다. 다른 빌라나 일정을 확인해 주세요.",
    "visibleOnReturn": true,
    "headingFocused": true,
    "retainedDateGuests": true,
    "alternative": "Suite",
    "retainedNameEmail": true,
    "stored": [
      {
        "unit": "essential-1",
        "status": "confirmed"
      },
      {
        "unit": "essential-2",
        "status": "confirmed"
      }
    ],
    "failedRequestRows": 0,
    "essentialBefore": 2,
    "essentialAfter": 0,
    "removed": 2,
    "restored": true
  },
  {
    "view": "mobile",
    "viewport": {
      "width": 390,
      "height": 844
    },
    "arrival": "2027-01-06",
    "departure": "2027-01-08",
    "attemptCodes": [
      200,
      200,
      409
    ],
    "submittedWithinMs": 0,
    "error": "unavailable",
    "notice": "선택한 빌라가 마감되었습니다. 다른 빌라나 일정을 확인해 주세요.",
    "visibleOnReturn": true,
    "headingFocused": true,
    "retainedDateGuests": true,
    "alternative": "Suite",
    "retainedNameEmail": true,
    "stored": [
      {
        "unit": "essential-1",
        "status": "confirmed"
      },
      {
        "unit": "essential-2",
        "status": "confirmed"
      }
    ],
    "failedRequestRows": 0,
    "essentialBefore": 2,
    "essentialAfter": 0,
    "removed": 2,
    "restored": true
  }
]
```

</details>

### 사이트와 예약 흐름

- **브랜드 경험** — 홈에서 이미지 캐러셀, 브랜드 소개, 경험과 시간대 선택을 제공한다.
- **빌라 탐색** — 항공 사진에서 빌라를 선택하고, 상세 페이지에서 사진 갤러리와 편의시설을 확인한다.
- **체험 예약** — 일정과 인원, 빌라 유형과 예약자 정보를 선택하고 요금을 확인한 뒤 예약한다. 유형별 잔여 동 수와 VAT 포함 요금을 표시한다.

## 기술 스택과 배포

| 구분 | 기술과 역할 |
| --- | --- |
| 웹 애플리케이션 | Next.js App Router, TypeScript, SCSS Modules |
| 데이터베이스 | Supabase PostgreSQL과 예약 함수 |
| 배포 | Vercel Production 및 Preview |
| 검증 | GitHub Actions, k6, Playwright |

- **CI** — PR에서 lint, 타입 검사와 프로덕션 빌드를 실행한다.
- **배포 환경** — 개발과 Preview는 Supabase 개발 프로젝트를 사용한다. 공개용 데이터베이스는 아직 구성하지 않았다.

## 아키텍처와 폴더 구조

예약 화면은 Next.js 예약 API를 통해 Supabase PostgreSQL 함수에 가용성 조회와 예약 확정을 요청한다. 개발과 Preview 예약은 각각 별도 스키마에 저장한다.

<details>
<summary>주요 폴더 보기</summary>

```text
app/
  api/reservations/   예약 API
  book/               예약 화면과 날짜 선택
  home/               홈 구성 요소
  villas/             빌라 소개와 상세 화면
  lib/                Supabase 클라이언트
supabase/migrations/  예약 스키마와 함수
tests/                날짜, 예약 SQL, 동시성 테스트
docs/                 기획, 설계와 검증 기록
```

</details>

## 트러블슈팅

- **예약 성능** — 첫 Preview 실험에서 10명 기준 P95가 2.030초로 목표를 초과했다. 후보 동 배정을 하나의 DB 호출로 합친 뒤 다시 측정했다. [해결 과정과 결과](docs/RESERVATION_CONCURRENCY.md#preview에서-발견한-병목과-재검증)
- **모바일 화면 회전** — 화면 회전 후 홈 소개 문구가 나타나지 않는 문제를 크기 변화 감지와 등장 기준 재계산으로 수정했다.

<details>
<summary>모바일 화면 회전 문제 해결 과정</summary>

- **증상** — 모션 감소 설정을 끈 상태에서 390 × 844 세로 화면을 844 × 390 가로 화면으로 전환하면 소개 문구가 숨겨졌다.
- **원인** — [Introduction](app/home/introduction.tsx)이 등장 기준을 최초 한 번만 계산했다. 회전 후 보일 수 있는 영역이 기존 기준보다 작아 [등장 효과](app/home/introduction.module.scss)가 대기 상태로 남았다.
- **해결** — `resize`와 `ResizeObserver`로 크기 변화를 감지하고 `IntersectionObserver`를 다시 만든다. 반올림 오차를 고려해 브라우저가 적용한 `thresholds[0]`과 비교한다.
- **검증** — 로컬 프로덕션 빌드와 Chrome 화면 크기 변경으로 확인했다. 등장 전후 경계와 데스크톱·모바일 크기의 스크린샷, 등장 지연 및 모션 감소 설정을 확인했다. 실제 기기 회전은 검증하지 않았다.

</details>

## 실행 방법

Node.js 24와 pnpm 11이 필요하다.

<details>
<summary>설치와 개발 서버 실행</summary>

```sh
pnpm install --frozen-lockfile
pnpm dev
```

개발 서버의 기본 주소는 `http://localhost:3000`이다.

```sh
pnpm lint
pnpm typecheck
pnpm build
```

</details>

<details>
<summary>예약 API 환경 변수 설정</summary>

`.env.example`을 `.env.local`로 복사하고 Supabase 개발 프로젝트의 URL과 publishable key, 서버 전용 `BOOKING_RPC_TOKEN`을 설정한다. `.env.local`은 Git에 포함하지 않는다.

자세한 설정은 [예약 개발 환경](docs/RESERVATION.md#개발-환경)을 참고한다. 동시성 테스트의 별도 인증 정보와 재현 절차는 [검증 보고서](docs/RESERVATION_CONCURRENCY.md#재현-방법)에 정리했다.

</details>

<details>
<summary>프로젝트 문서</summary>

- [작업 규칙](AGENTS.md)
- [브랜드와 공간 세계관](docs/BRAND.md)
- [디자인 원칙](docs/DESIGN.md)
- [Alpen Tesitin 레퍼런스 분석](docs/REFERENCE.md)
- [사이트 구조와 탐색 흐름 초안](docs/SITEMAP.md)
- [빌라 상세 정보 기획안](docs/VILLA_DETAILS.md)
- [예약 시스템 기획안](docs/RESERVATION.md)
- [예약 동시성 검증 보고서](docs/RESERVATION_CONCURRENCY.md)
- [프로젝트 로드맵](docs/ROADMAP.md)

</details>
