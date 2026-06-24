/**
 * cms-loader.js — Google Sheets CMS 연동 스크립트 (웹에 게시 / CSV 방식)
 * 한국서간원 (주식회사 보수)
 *
 * 동작 방식:
 *  - Google 시트를 "파일 → 공유 → 웹에 게시"로 게시한 뒤,
 *    각 언어 탭(KO/EN/CN)을 CSV로 읽어와 data-cms 위치에 자동 주입합니다.
 *  - 시트 A열 = 항목키(data-cms 값), B열 = 내용. (C열 설명은 무시됨)
 *
 * 시트 교체 시 수정할 곳: 아래 PUB_ID 와 GID 값.
 *  - PUB_ID : 게시 주소(.../d/e/[이 부분]/pubhtml)의 가운데 토큰
 *  - GID    : 각 탭의 gid (시트 탭 클릭 시 주소 끝 #gid=숫자, 또는 게시 주소의 gid 파라미터)
 */

(function () {
  /* ────────────────────────────────────────────
   *  ★ 시트 교체 시 여기만 수정하세요 ★
   * ──────────────────────────────────────────── */
  var PUB_ID = '2PACX-1vRBCGe31Cx4riSFacBEJN3P2ObvyGGVZ8c9-m3S-La8HZam2xuuyA-VJJ2g6OnNpnpoxufzDG_24WRS';
  var GID = {
    KO: '788804881',
    EN: '489554727',
    CN: '1099998233'
  };
  /* ──────────────────────────────────────────── */

  // 현재 페이지의 언어 감지 (URL 경로 기준)
  function getLang() {
    var path = window.location.pathname;
    if (path.indexOf('/en/') !== -1 || path.match(/\/en$/)) return 'EN';
    if (path.indexOf('/cn/') !== -1 || path.match(/\/cn$/)) return 'CN';
    return 'KO';
  }

  // CSV 텍스트 → 행 배열(각 행은 셀 배열). 따옴표/내부 콤마/줄바꿈/이스케이프("") 처리
  function parseCSV(text) {
    var rows = [];
    var row = [];
    var field = '';
    var inQuotes = false;
    var i = 0;
    var n = text.length;

    // 선행 BOM 제거
    if (text.charCodeAt(0) === 0xFEFF) { i = 1; }

    while (i < n) {
      var ch = text[i];

      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
          inQuotes = false; i++; continue;
        }
        field += ch; i++; continue;
      }

      if (ch === '"') { inQuotes = true; i++; continue; }
      if (ch === ',') { row.push(field); field = ''; i++; continue; }
      if (ch === '\r') { i++; continue; }
      if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; i++; continue; }
      field += ch; i++;
    }
    // 마지막 필드/행 마무리
    row.push(field);
    rows.push(row);
    return rows;
  }

  // 행 배열 → {key: value} 객체
  function toMap(rows) {
    var result = {};
    rows.forEach(function (cols) {
      if (!cols || cols.length < 2) return;
      var key = (cols[0] || '').trim();
      var val = cols[1];
      if (!key) return;
      // 헤더 행 건너뛰기
      if (key.indexOf('항목키') === 0) return;
      if (val != null) result[key] = val;
    });
    return result;
  }

  // 어떤 형식의 유튜브 링크/ID에서든 11자리 영상 ID 추출
  function ytId(u) {
    u = String(u).trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(u)) return u; // 영상 ID만 입력한 경우
    var m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|shorts\/|live\/|watch\?(?:.*&)?v=))([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
  }

  // DOM에 데이터 주입
  function inject(data) {
    // 텍스트/HTML 주입: data-cms="key" → innerHTML 교체
    document.querySelectorAll('[data-cms]').forEach(function (el) {
      var key = el.getAttribute('data-cms');
      if (data[key] !== undefined && data[key] !== '') {
        el.innerHTML = data[key];
      }
    });

    // 이미지 src 교체: data-cms-src="key"
    document.querySelectorAll('[data-cms-src]').forEach(function (el) {
      var key = el.getAttribute('data-cms-src');
      if (data[key] !== undefined && data[key] !== '') {
        el.src = data[key];
        var altKey = key + '-alt';
        if (data[altKey]) el.alt = data[altKey];
      }
    });

    // 유튜브 영상 교체: data-cms-video="key"
    // 시트에 일반 링크(watch?v=, youtu.be/), embed 링크, 또는 영상 ID만 넣어도 embed 주소로 변환
    document.querySelectorAll('[data-cms-video]').forEach(function (el) {
      var key = el.getAttribute('data-cms-video');
      if (data[key] !== undefined && data[key] !== '') {
        var id = ytId(data[key]);
        if (id) el.src = 'https://www.youtube.com/embed/' + id + '?playsinline=1&rel=0';
      }
    });
  }

  // 메인 실행 함수
  function loadCMS() {
    if (!PUB_ID || PUB_ID.indexOf('2PACX') !== 0) {
      // 미설정 시 조용히 종료 (사이트는 정적 콘텐츠로 정상 표시)
      return;
    }

    var lang = getLang();
    var gid = GID[lang];
    if (!gid) return;

    var url = 'https://docs.google.com/spreadsheets/d/e/' + PUB_ID +
              '/pub?gid=' + gid + '&single=true&output=csv';

    fetch(url, { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then(function (text) {
        var data = toMap(parseCSV(text));
        inject(data);
      })
      .catch(function (e) {
        // 네트워크 오류 시 조용히 실패 → 기존 정적 HTML이 그대로 표시됨
        console.warn('[CMS] 데이터 로드 실패 (정적 콘텐츠 유지):', e.message);
      });
  }

  // DOM 준비 완료 후 실행
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadCMS);
  } else {
    loadCMS();
  }
})();
