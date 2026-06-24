# 한국 건강식품 회사 웹사이트 프로젝트 — 인수인계 프롬프트

## 프로젝트 개요
**회사명:** 주식회사 보수 (한국 한방 건강식품 회사)
**사이트명:** Hankook Seoganwon
**배포 플랫폼:** Vercel
**작업 폴더:** `/hankook-seoganwon/` (Cowork 마운트 폴더)

---

## 완성된 사이트 구조

### 언어별 폴더
- **한국어(KO):** `/hankook-seoganwon/*.html` (루트)
- **영어(EN):** `/hankook-seoganwon/en/*.html`
- **중국어(CN):** `/hankook-seoganwon/cn/*.html`

### 페이지 목록 (각 언어별 동일)
| 파일명 | 페이지 |
|---|---|
| `index.html` | 메인 홈 |
| `about.html` | 회사 소개 |
| `partner.html` | 파트너 |
| `store.html` | 매장 안내 |
| `seogwanwon.html` | 서관원 제품 |
| `jeongsampum.html` | 정삼품 제품 |
| `hyeolhaengdan.html` | 혈행단 제품 |
| `research.html` | 연구소 소개 |
| `customer.html` | 고객센터 |

### 이미지 경로
- 모든 이미지: `/assets/images/` (루트 기준 상대경로)
- EN 페이지에서는 `../assets/images/`
- CN 페이지에서도 `../assets/images/`

---

## 현재 구현 상태

### 1. 언어 전환 버튼
모든 페이지 헤더에 언어 전환 버튼 있음.
텍스트만 표시 (플래그 아이콘 없음): `한국어 | English | 中文`

- 현재 언어는 `<span class="lang-option active">` (클릭 불가)
- 다른 언어는 `<a href="..." class="lang-option">` (링크)
- Active 스타일: `font-weight: 700; color: #FF7E00`

**링크 패턴:**
- KO 페이지 → EN: `en/[page].html` / CN: `cn/[page].html`
- EN 페이지 → KO: `../[page].html` / CN: `../cn/[page].html`
- CN 페이지 → KO: `../[page].html` / EN: `../en/[page].html`

### 2. 헤더 패딩 통일
모든 페이지 헤더 패딩이 동일하게 맞춰짐:
- top-bar: `padding: 6px 40px`
- header: `padding: 20px 40px`
- 1024px 브레이크포인트: `padding: 16px 24px`

### 3. 네비게이션 명칭 통일
- EN 페이지 고객센터 탭: **"Customer Service"** 로 통일 (Contact Us 아님)

### 4. 연구소 버튼 링크
모든 언어 index.html에서 연구소 카드 버튼이 research.html로 연결됨:
```html
<!-- KO -->
<a href="research.html" class="card-bottom">주식회사 보수 연구소</a>
<!-- EN -->
<a href="research.html" class="card-bottom">Samsung Pharm Research Lab</a>
<!-- CN -->
<a href="research.html" class="card-bottom">补寿研究所</a>
```

### 5. 배너 구조 (한국어 index.html 기준)

#### 배너 1 (Main1.png)
- 기존 슬라이드, 이미지 그대로 유지

#### 배너 2 (Main2.png — 반응형 3분할 배너)
- 원본 이미지: `Main2.png` (6601×1586px)
- Python Pillow로 3분할하여 저장:
  - `banner_left.png` — x: 0~1023 (1023×1586) — 왼쪽 사이드패널 (삼성팜 로고)
  - `banner_center.png` — x: 1023~5567 (4544×1586) — 중앙 콘텐츠 (흰색 박스)
  - `banner_right.png` — x: 5567~6601 (1034×1586) — 오른쪽 사이드패널 (補壽 로고)

**CSS:**
```css
.banner2-wrap {
  width: 100%;
  background-color: #CF340A;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: stretch;
}
.banner2-center {
  position: relative;
  flex: 0 0 auto;
  width: min(100%, 1280px);
  margin: 0 auto;
  aspect-ratio: 4544 / 1586;
  background-image: url('assets/images/banner_center.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  z-index: 2;
}
.banner2-side {
  position: absolute;
  top: 0;
  height: 100%;
  background-size: 100% 100%;
  background-repeat: no-repeat;
  z-index: 1;
  pointer-events: none;
}
.banner2-side-left {
  left: 0;
  aspect-ratio: 1023 / 1586;
  background-image: url('assets/images/banner_left.png');
}
.banner2-side-right {
  right: 0;
  aspect-ratio: 1034 / 1586;
  background-image: url('assets/images/banner_right.png');
}
@media (max-width: 768px) {
  .banner2-side { display: none; }
  .banner2-center { width: 100%; }
}
```

**HTML:**
```html
<div class="banner-slide">
  <div class="banner2-wrap">
    <div class="banner2-side banner2-side-left"></div>
    <div class="banner2-center"></div>
    <div class="banner2-side banner2-side-right"></div>
  </div>
</div>
```

#### 배너 3 (Main1.png 반복)
- 세 번째 슬라이드

#### 배너 슬라이드 자동 전환
- JavaScript 자동 슬라이드 + 도트 인디케이터 3개

---

## 폰트

| 언어 | 폰트 |
|---|---|
| 한국어 | Noto Serif KR (Google Fonts) |
| 영어 | Noto Serif / Noto Sans |
| 중국어 | Noto Serif SC / Noto Sans SC (Google Fonts) |

---

## 다음 작업 예정 (미완성)

### 모바일 배너 추가
- 배너 2 (Main2.png)는 모바일에서 센터 이미지만 표시됨
- 모바일 전용 배너 이미지 제작 예정 (사용자가 직접 제작)
- **권장 제작 사이즈: 750 × 440 px** (배너 1·3과 높이 통일 기준, 레티나 2배)
- 이미지 파일명 결정 후 모바일 분기 CSS 적용 필요:
```css
@media (max-width: 768px) {
  /* 모바일 전용 배너 이미지 교체 예정 */
}
```

---

## 작업 시 주의사항

1. **EN 페이지 이미지 경로:** `../assets/images/` (루트 아님)
2. **CN 페이지 이미지 경로:** `../assets/images/` (동일)
3. **파트너 페이지 이미지:** `_kor.png` → `_eng.png` 로 이미 교체됨 (EN 기준)
4. **백업 파일:** `*.html.bak` 파일들은 수정 전 백업본 (삭제 가능)
5. **언어 전환 버튼에 플래그 아이콘 추가 금지** (사용자 요청)
6. **배너 수정 시 EN/CN 페이지에도 동일하게 반영** 필요

---

## 기술 스택
- 순수 HTML/CSS/JavaScript (프레임워크 없음)
- Google Fonts CDN
- Vercel 배포 (`vercel.json` 존재)
