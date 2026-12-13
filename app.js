/* ============================================================
   명지초 파파싱어즈 — 30주년 홈페이지 (1차 동작 시안)
   데이터: 브라우저 localStorage (데모)
   ============================================================ */
(function () {
  'use strict';

  /* ─────────── 저장소 (file:// 에서 막히면 메모리로 대체) ─────────── */
  const memoryStore = {};
  let persistOK = true;
  try {
    localStorage.setItem('__ps_probe', '1');
    localStorage.removeItem('__ps_probe');
  } catch (e) { persistOK = false; }

  const store = {
    get(key) {
      try { return persistOK ? localStorage.getItem(key) : (memoryStore[key] ?? null); }
      catch (e) { return memoryStore[key] ?? null; }
    },
    set(key, value) {
      memoryStore[key] = value;
      if (!persistOK) return false;
      try { localStorage.setItem(key, value); return true; }
      catch (e) { return false; }
    },
    remove(key) {
      delete memoryStore[key];
      try { localStorage.removeItem(key); } catch (e) {}
    }
  };

  const KEY = 'papasingers.db.v1';
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const uid = (p) => (p || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nowISO = () => new Date().toISOString();

  /* ─────────── 초기 데이터 ─────────── */
  function seed() {
    return {
      version: 1,
      users: [
        { id: 'u-admin', name: '이승우', email: 'president@papasingers.kr', pw: '1234', role: 'admin', part: '회장', status: 'approved', joined: '2026-03-02' },
        { id: 'u-demo', name: '김도현', email: 'member@papasingers.kr', pw: '1234', role: 'member', part: '테너', status: 'approved', joined: '2024-03-11' },
        { id: 'u-pending', name: '박성진', email: 'park@example.com', pw: '1234', role: 'member', part: '베이스', status: 'pending', joined: '2026-12-10' }
      ],
      session: null,
      posts: [
        {
          id: 'p-2027', kind: 'photo', year: 2027, date: '', photos: [],
          title: '2027 창단 30주년 기념 연주회 — 준비 노트',
          desc: '30주년 무대를 준비하는 단원들만의 기록입니다. 연습 사진과 회의 메모를 이곳에 모읍니다.',
          visibility: 'members', authorId: null, authorName: '이승우', createdAt: nowISO()
        },
        {
          id: 'p-2026', kind: 'video', year: 2026, date: '2026-10-28', youtubeId: 'I2V8ZRrbcJE', photos: [],
          title: '제26회 음악학습발표회 — 파파싱어즈',
          desc: '명지초등학교 제26회 음악학습발표회 아버지 합창단 무대 영상입니다. 학교 공식 유튜브 채널에 2026년 10월 28일 공개되었습니다.',
          visibility: 'public', authorId: null, authorName: '명지초등학교(공식)', createdAt: nowISO()
        },
        {
          id: 'p-2024', kind: 'photo', year: 2024, date: '2024-10-26', photos: [],
          title: '제25회 음악학습발표회 특별연주',
          desc: '명지전문대학 체육관 특설무대. 1~6학년 학년별 연주에 이어 참빛콰이어·명지오케스트라와 함께 파파싱어즈가 특별 연주를 선보였습니다.',
          visibility: 'public', authorId: null, authorName: '명지초등학교 기록', createdAt: nowISO()
        },
        {
          id: 'p-2012', kind: 'photo', year: 2012, date: '2012-11-17', photos: [],
          title: '창단 15주년 기념 제1회 연주회',
          desc: '원천교회에서 열린 첫 연주회. 같은 자리에서 소년소녀가장돕기 성금 전달식이 있었습니다.',
          visibility: 'public', authorId: null, authorName: '명지초등학교 기록', createdAt: nowISO()
        }
      ],
      notices: [
        {
          id: 'n-1', title: '2027년 창단 30주년 준비, 단원 여러분께',
          body: '내년 창단 30주년을 맞아 기념 연주회를 준비합니다.\n연습 일정과 레퍼토리는 확정되는 대로 이곳과 단원 단체방에 함께 공지하겠습니다.\n오래 활동하신 선배 단원들께도 연락 부탁드립니다.',
          isPublic: true, authorName: '이승우', createdAt: '2026-12-06T10:00:00.000Z'
        },
        {
          id: 'n-2', title: '12월 연습 일정 안내 (예시)',
          body: '12월 연습은 16일, 23일 저녁 8시에 진행합니다.\n30일은 송년의 밤으로, 가족 초대는 추후 공지합니다.',
          isPublic: false, authorName: '이승우', createdAt: '2026-12-06T10:05:00.000Z'
        },
        {
          id: 'n-3', title: '신입 단원 추천 부탁드립니다 (예시)',
          body: '아이 학급에 노래 좋아하시는 아버지가 계시면 편하게 추천해 주세요.\n신입 단원 문의 폼이 홈페이지에 열려 있습니다.',
          isPublic: false, authorName: '이승우', createdAt: '2026-12-08T09:20:00.000Z'
        }
      ],
      schedules: [
        { id: 's-1', date: '2026-12-16', time: '20:00', title: '12월 정기 연습 (예시)', place: '명지초 음악실', memo: '30주년 레퍼토리 1차 합' },
        { id: 's-2', date: '2026-12-23', time: '20:00', title: '12월 정기 연습 (예시)', place: '명지초 음악실', memo: '파트별 연습' },
        { id: 's-3', date: '2026-12-30', time: '19:00', title: '송년의 밤 (예시)', place: '장소 미정', memo: '가족 초대 여부 확인 중' },
        { id: 's-4', date: '2027-01-13', time: '20:00', title: '1월 정기 연습 (예시)', place: '명지초 음악실', memo: '' }
      ],
      invites: [
        { code: 'PAPA2027', label: '2027 신입 단원 모집', active: true, uses: 3, created: '2026-11-20' },
        { code: 'SING30', label: '30주년 준비 단원', active: true, uses: 1, created: '2026-11-20' }
      ],
      applications: [
        { id: 'a-1', name: '정우성', grade: '3학년', phone: '010-2345-6789', email: '', part: '베이스', note: '기타를 조금 칩니다. 저녁 연습 가능합니다.', createdAt: '2026-12-09T11:12:00.000Z', handled: false }
      ]
    };
  }

  let db;
  function load() {
    const raw = store.get(KEY);
    if (!raw) { db = seed(); save(); return; }
    try { db = JSON.parse(raw); } catch (e) { db = seed(); save(); }
    if (!db || !Array.isArray(db.users)) { db = seed(); save(); }
  }
  function save() {
    const ok = store.set(KEY, JSON.stringify(db));
    if (!ok) toast('저장 공간이 부족해 이번 변경은 이 브라우저에 남지 않았습니다. 사진 수를 줄이거나 영상은 유튜브 링크를 써 주세요.', 'error', 6000);
    return ok;
  }

  /* ─────────── 세션 / 권한 ─────────── */
  const me = () => db.users.find((u) => u.id === db.session) || null;
  const isAdmin = () => { const u = me(); return !!u && u.role === 'admin'; };
  const isMember = () => !!me();
  const canManage = (post) => isAdmin() || (post && post.authorId && me() && post.authorId === me().id);

  /* ─────────── 토스트 ─────────── */
  function toast(msg, type, ms) {
    const el = document.createElement('div');
    el.className = 'toast' + (type ? ' is-' + type : '');
    el.textContent = msg;
    $('#toastWrap').appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 320); }, ms || 3200);
  }

  /* ─────────── 모달 ─────────── */
  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    const focusable = m.querySelector('input:not([type=hidden]), select, textarea, button');
    if (focusable) setTimeout(() => focusable.focus({ preventScroll: true }), 60);
  }
  function closeModal(m) {
    const el = typeof m === 'string' ? document.getElementById(m) : m;
    if (!el) return;
    el.hidden = true;
    if (!$$('.modal:not([hidden])').length) document.body.style.overflow = '';
    const vid = el.querySelector('iframe, video');
    if (vid) vid.remove();
  }
  let confirmHandler = null;
  function askConfirm(message, onYes, okLabel) {
    $('#confirmMsg').textContent = message;
    $('#confirmYes').textContent = okLabel || '삭제';
    confirmHandler = onYes;
    openModal('confirmModal');
  }
  $('#confirmYes').addEventListener('click', () => {
    const fn = confirmHandler;
    confirmHandler = null;
    closeModal('confirmModal');
    if (typeof fn === 'function') fn();
  });

  document.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('[data-close]');
    if (closeBtn) { closeModal(closeBtn.closest('.modal')); return; }
    if (e.target.classList.contains('modal')) closeModal(e.target);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const open = $$('.modal:not([hidden])').pop();
      if (open) closeModal(open);
    }
  });

  /* ─────────── 헤더 / 로그인 상태 ─────────── */
  function renderAuth() {
    const u = me();
    $('#whoArea').hidden = !u;
    $('#whoArea').classList.toggle('is-shown', !!u);
    $('#loginBtn').hidden = !!u;
    $('#loginBtn').classList.toggle('is-shown', !u);
    $('#logoutBtn').hidden = !u;
    $('#logoutBtn').classList.toggle('is-shown', !!u);
    if (u) {
      $('#whoName').textContent = u.name + (u.role === 'admin' ? ' 회장' : '');
      $('#whoBadge').textContent = u.role === 'admin' ? '회' : '단';
      $('#whoBadge').classList.toggle('is-admin', u.role === 'admin');
    }
    const navAuth = $('#navAuthBtn');
    if (navAuth) navAuth.textContent = u ? '로그아웃' : '단원 로그인';
    $$('[data-admin-link], [data-admin-only], .admin-only').forEach((el) => { el.hidden = !isAdmin(); });
    const adminNav = $('.nav a[href="#/admin"]');
    if (adminNav) adminNav.hidden = !isAdmin();
  }

  /* ─────────── 장소 표시용 이미지 (사진이 없을 때) ─────────── */
  function placeholder(year, label) {
    const tones = {
      old: ['#eef7fe', '#dcecfa', '#2b6f9e'],
      mid: ['#f6fbff', '#e6f2fc', '#2f86c9'],
      new: ['#fffaf0', '#fdeed6', '#a97a1f']
    };
    const t = year < 2016 ? tones.old : (year < 2024 ? tones.mid : tones.new);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${t[0]}"/><stop offset="1" stop-color="${t[1]}"/></linearGradient></defs>
      <rect width="480" height="360" fill="url(#g)"/>
      <g stroke="${t[2]}" stroke-opacity=".26">
        ${[0, 1, 2, 3, 4].map((i) => `<line x1="0" y1="${124 + i * 22}" x2="480" y2="${124 + i * 22}"/>`).join('')}
      </g>
      <rect x="18" y="18" width="444" height="324" fill="none" stroke="${t[2]}" stroke-opacity=".38"/>
      <text x="240" y="150" text-anchor="middle" font-family="Georgia,serif" font-size="26" fill="${t[2]}" fill-opacity=".8">♪</text>
      <text x="240" y="212" text-anchor="middle" font-family="Georgia,serif" font-size="62" fill="#1d2836" fill-opacity=".82">${year}</text>
      <text x="240" y="252" text-anchor="middle" font-family="sans-serif" font-size="12" letter-spacing="4" fill="${t[2]}" fill-opacity=".9">PAPA SINGERS</text>
      <text x="240" y="316" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6f7c8a">${label}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const KIND_LABEL = { photo: '사진', video: '영상' };
  const VIS_LABEL = { public: '전체 공개', members: '단원 공개' };
  const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토'];

  function fmtDate(d) {
    if (!d) return '';
    const parts = String(d).split('-');
    if (parts.length < 3) return d;
    return `${parts[0]}.${parts[1]}.${parts[2]}`;
  }
  function fmtDateKr(d) {
    if (!d) return '';
    const p = String(d).split('-').map(Number);
    if (p.length < 3) return d;
    const dt = new Date(p[0], p[1] - 1, p[2]);
    return `${p[1]}월 ${p[2]}일 (${WEEKDAY[dt.getDay()]})`;
  }

  /* ─────────── 연혁 ─────────── */
  const TIMELINE = [
    { year: '1997', sub: '창단', title: '아버지들, 처음 모이다', body: '명지초등학교 아버지들로 구성된 아버지 중창단으로 출발했습니다. 2012년 제1회 연주회가 ‘창단 15주년 기념’으로 기록되어 창단 연도가 1997년으로 확인됩니다.', tag: '근거' },
    { year: '2012', sub: '11.17', title: '창단 15주년 기념 제1회 연주회', body: '11월 17일(토) 오후 7시, 원천교회. 명지 가족과 어린이들 앞에서 첫 연주회를 열었고, 같은 자리에서 소년소녀가장돕기 성금 전달식이 있었습니다.' },
    { year: '2021', sub: '03.12', title: '신입 단원 모집 공고 시작', body: '매년 3월 초 학교 공지사항으로 신입 단원을 모집합니다. 2021년·2022년·2024년 모두 3월 초에 공고가 올라왔습니다.' },
    { year: '2024', sub: '10.26', title: '제25회 음악학습발표회 특별연주', body: '명지전문대학 체육관 특설무대. 1~6학년 학년별 연주와 참빛콰이어, 명지오케스트라 무대에 이어 파파싱어즈가 특별 연주를 선보였습니다.' },
    { year: '2026', sub: '10', title: '제26회 음악학습발표회 특별연주', body: '음악학습발표회 무대에 다시 올랐고, 영상이 학교 공식 유튜브 채널에 공개되었습니다(2026.10.28).' },
    { year: '2027', sub: '창단 30주년', title: '서른 해를 기념하는 무대', body: '창단 30주년 기념 연주회를 준비하고 있습니다. 일시·장소·레퍼토리는 확정되는 대로 공지합니다.', tag: 'soon' }
  ];

  function timelineHTML(compact) {
    return TIMELINE.map((t) => `
      <li>
        <div class="tl-year">${t.year}<small>${t.sub}</small></div>
        <div class="tl-body">
          <h3>${esc(t.title)} ${t.tag === '근거' ? '<span class="need">창단연도 근거</span>' : ''}${t.tag === 'soon' ? '<span class="soon">준비 중</span>' : ''}</h3>
          <p>${esc(t.body)}</p>
        </div>
      </li>`).join('');
  }

  /* ─────────── 아카이브 카드 ─────────── */
  function postCover(post) {
    if (post.kind === 'photo' && post.photos && post.photos.length) return post.photos[0];
    return placeholder(post.year, post.photos && post.photos.length ? '' : '사진 준비 중');
  }

  function cardHTML(post) {
    const locked = post.visibility === 'members' && !isMember();
    const media = post.kind === 'video'
      ? `<div class="arch-media">
           <img src="${placeholder(post.year, '영상')}" alt="">
           <div class="play-badge"><span aria-hidden="true">▶</span></div>
         </div>`
      : `<div class="arch-media"><img src="${postCover(post)}" alt="${esc(post.title)}" loading="lazy"></div>`;
    return `<button class="arch-card ${locked ? 'is-locked' : ''}" type="button" data-post="${post.id}" aria-label="${esc(post.title)}">
      ${media}
      <div class="arch-badges">
        <span class="badge year">${post.year}</span>
        ${post.kind === 'video' ? '<span class="badge">영상</span>' : ''}
        ${post.visibility === 'members' ? '<span class="badge lock">단원</span>' : ''}
      </div>
      ${locked ? '<div class="lock-note"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/></svg><span>단원에게만 공개된 기록입니다</span></div>' : ''}
      <div class="arch-body">
        <span class="arch-title">${esc(post.title)}</span>
        ${post.desc ? `<span class="arch-desc">${esc(post.desc)}</span>` : ''}
        <span class="arch-foot"><span>${esc(post.authorName || '')}</span><span>${fmtDate(post.date)}</span></span>
      </div>
    </button>`;
  }

  /* ─────────── 라우터 ─────────── */
  const ROUTES = ['home', 'about', 'archive', 'members', 'join', 'admin'];
  let currentView = 'home';

  function route() {
    const hash = (location.hash || '#/home').replace(/^#\/?/, '');
    let view = hash.split('?')[0] || 'home';
    if (!ROUTES.includes(view)) view = 'home';
    if (view === 'admin' && !isAdmin()) {
      toast('관리자만 볼 수 있는 페이지입니다.', 'warn');
      view = 'home';
      history.replaceState(null, '', '#/home');
    }
    currentView = view;
    $$('.modal:not([hidden])').forEach((m) => closeModal(m));
    $$('.view').forEach((s) => { s.hidden = s.dataset.view !== view; });
    $$('.nav a').forEach((a) => a.classList.toggle('is-active', a.dataset.nav === view));
    $('#nav').classList.remove('is-open');
    $('#menuBtn').setAttribute('aria-expanded', 'false');
    window.scrollTo({ top: 0, behavior: 'auto' });
    renderView(view);
  }

  function renderView(view) {
    if (view === 'home') { $('#homeTimeline').innerHTML = timelineHTML(true); renderHomeArchive(); }
    if (view === 'about') { $('#fullTimeline').innerHTML = timelineHTML(false); }
    if (view === 'archive') { renderChips(); renderArchive(); }
    if (view === 'members') { renderMembers(); }
    if (view === 'admin') { renderAdmin(); }
  }

  function renderHomeArchive() {
    const visible = db.posts
      .filter((p) => p.visibility === 'public' || isMember())
      .sort((a, b) => (b.year - a.year) || String(b.date).localeCompare(String(a.date)))
      .slice(0, 4);
    $('#homeArchive').innerHTML = visible.map(cardHTML).join('');
  }

  /* ─────────── 아카이브 ─────────── */
  let activeYear = 'all';
  let searchTerm = '';

  function availableYears() {
    const years = new Set(db.posts.map((p) => Number(p.year)).filter(Boolean));
    ['2027', '2026', '2025', '2024'].forEach((y) => years.add(Number(y)));
    return Array.from(years).sort((a, b) => b - a);
  }

  function passes(post) {
    if (activeYear === 'all') return true;
    if (activeYear === 'old') return Number(post.year) <= 2016;
    return Number(post.year) === Number(activeYear);
  }

  function renderChips() {
    const all = db.posts;
    const countFor = (y) => all.filter((p) => (y === 'old' ? Number(p.year) <= 2016 : Number(p.year) === Number(y))).length;
    const chips = [{ key: 'all', label: '전체', n: all.length }];
    availableYears().forEach((y) => {
      if (y <= 2016) return;
      const n = countFor(y);
      if (n > 0 || y === 2027) chips.push({ key: String(y), label: String(y) + '년', n });
    });
    const oldCount = all.filter((p) => Number(p.year) <= 2016).length;
    if (oldCount > 0) chips.push({ key: 'old', label: '과거 추억', n: oldCount });
    if (!chips.some((c) => c.key === activeYear)) activeYear = 'all';
    $('#yearChips').innerHTML = chips.map((c) => `
      <button class="chip ${c.key === activeYear ? 'is-active' : ''}" role="tab" type="button" data-year="${c.key}">
        ${c.label}${c.n ? `<span class="count">${c.n}</span>` : ''}
      </button>`).join('');
  }

  function renderArchive() {
    const q = searchTerm.trim().toLowerCase();
    const list = db.posts
      .filter(passes)
      .filter((p) => !q || (p.title + ' ' + (p.desc || '') + ' ' + (p.authorName || '')).toLowerCase().includes(q))
      .sort((a, b) => (b.year - a.year) || String(b.date || '').localeCompare(String(a.date || '')) || b.createdAt.localeCompare(a.createdAt));

    $('#archiveGrid').innerHTML = list.map(cardHTML).join('');
    const empty = $('#archiveEmpty');
    empty.hidden = list.length > 0;
    const p = $('#archivePermission');
    p.innerHTML = isMember()
      ? `<span class="dot"></span> ${esc(me().name)} 단원으로 로그인했습니다. 사진·영상을 올리고, 내가 올린 기록은 수정·삭제할 수 있습니다.`
      : `<span class="dot"></span> 열람은 누구나 가능합니다. <strong>올리기는 로그인한 단원만</strong> 할 수 있습니다.`;
  }

  /* ─────────── 게시물 상세 ─────────── */
  function openDetail(id) {
    const post = db.posts.find((p) => p.id === id);
    if (!post) return;
    if (post.visibility === 'members' && !isMember()) { openLogin('단원에게만 공개된 기록입니다. 로그인 후 볼 수 있습니다.'); return; }

    let media = '';
    const canEmbed = /^https?:$/.test(location.protocol);
    if (post.kind === 'video') {
      if (post.youtubeId && canEmbed) {
        media = `<iframe src="https://www.youtube-nocookie.com/embed/${esc(post.youtubeId)}?rel=0" title="${esc(post.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      } else if (post.youtubeId) {
        // 파일로 바로 열었을 때는 유튜브가 임베드를 막으므로(오류 153) 포스터 + 새 창 링크로 보여 줍니다.
        media = `<a class="video-poster" href="https://www.youtube.com/watch?v=${esc(post.youtubeId)}" target="_blank" rel="noopener">
            <img src="https://img.youtube.com/vi/${esc(post.youtubeId)}/hqdefault.jpg" alt="${esc(post.title)}">
            <span class="poster-play" aria-hidden="true">▶</span>
            <span class="poster-note">유튜브에서 보기 · 새 창으로 열립니다</span>
          </a>`;
      } else if (post.videoData) {
        media = `<video controls playsinline src="${post.videoData}"></video>`;
      }
    } else {
      media = `<img src="${postCover(post)}" alt="${esc(post.title)}">`;
    }

    const manage = canManage(post);
    $('#detailBody').innerHTML = `
      <div class="detail-media">${media}</div>
      <div class="detail-content">
        <div class="detail-kicker"><span>${post.year}</span><span>·</span><span>${KIND_LABEL[post.kind]}</span><span>·</span><span>${VIS_LABEL[post.visibility]}</span></div>
        <h2 id="detailTitle">${esc(post.title)}</h2>
        <p>${esc(post.desc || '설명이 아직 없습니다.')}</p>
        <div class="detail-meta">
          <span>올린 사람 · ${esc(post.authorName || '단원')}</span>
          ${post.date ? `<span>${post.kind === 'video' ? '공개·기록일' : '촬영일'} · ${fmtDateKr(post.date)}</span>` : ''}
        </div>
      </div>`;
    $('#detailActions').innerHTML = `
      ${post.kind === 'video' && post.youtubeId ? `<a class="btn btn-sm btn-ghost" href="https://www.youtube.com/watch?v=${esc(post.youtubeId)}" target="_blank" rel="noopener">유튜브에서 보기 ↗</a>` : ''}
      ${manage ? `<button class="btn btn-sm btn-ghost" type="button" data-edit="${post.id}">수정</button>
                  <button class="btn btn-sm btn-danger" type="button" data-del="${post.id}">삭제</button>` : ''}
      <button class="btn btn-sm btn-outline" type="button" data-close>닫기</button>`;
    openModal('detailModal');
  }

  /* ─────────── 업로드 / 수정 ─────────── */
  let uploadKind = 'photo';
  let pendingPhotos = [];

  function fillYearSelect(selected) {
    const sel = $('#postYear');
    const years = [];
    for (let y = 2027; y >= 1997; y--) years.push(y);
    sel.innerHTML = years.map((y) => `<option value="${y}" ${Number(selected) === y ? 'selected' : ''}>${y}년</option>`).join('');
  }

  function openUpload(post) {
    if (!isMember()) {
      openLogin('사진·영상을 올리려면 단원 로그인이 필요합니다.');
      return;
    }
    pendingPhotos = [];
    setUploadKind(post && post.kind === 'video' ? 'video' : 'photo');
    $('#uploadError').hidden = true;
    $('#photoPreview').innerHTML = '';
    $('#videoPreview').innerHTML = '';
    $('#videoUrl').value = '';
    $('#videoFile').value = '';
    $('#photoInput').value = '';

    if (post) {
      $('#uploadTitle').textContent = '게시물 수정';
      $('#uploadSubmit').textContent = '수정 저장';
      $('#editId').value = post.id;
      $('#postTitle').value = post.title;
      $('#postDesc').value = post.desc || '';
      $('#postDate').value = post.date || '';
      fillYearSelect(post.year);
      $$('input[name=visibility]').forEach((r) => { r.checked = r.value === post.visibility; });
      if (post.youtubeId) $('#videoUrl').value = 'https://youtu.be/' + post.youtubeId;
      if (post.photos && post.photos.length) {
        pendingPhotos = post.photos.slice();
        renderPhotoPreview();
      }
    } else {
      $('#uploadTitle').textContent = '사진·영상 올리기';
      $('#uploadSubmit').textContent = '올리기';
      $('#editId').value = '';
      $('#postTitle').value = '';
      $('#postDesc').value = '';
      $('#postDate').value = '';
      fillYearSelect(new Date().getFullYear());
      $$('input[name=visibility]').forEach((r) => { r.checked = r.value === 'public'; });
    }
    openModal('uploadModal');
  }

  function setUploadKind(kind) {
    uploadKind = kind;
    $$('.seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.kind === kind));
    $('#photoField').hidden = kind !== 'photo';
    $('#videoField').hidden = kind !== 'video';
  }

  function renderPhotoPreview() {
    $('#photoPreview').innerHTML = pendingPhotos.map((src, i) =>
      `<div style="position:relative"><img src="${src}" alt="미리보기 ${i + 1}">
        <button type="button" data-remove-photo="${i}" aria-label="사진 빼기"
          style="position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;border:0;background:#1c5f96;color:#fff;font-size:11px;cursor:pointer">✕</button>
      </div>`).join('');
  }

  function resizeImage(file, maxSide, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('decode'));
        img.onload = () => {
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function handlePhotoFiles(files) {
    const list = Array.from(files).slice(0, 6);
    for (const f of list) {
      if (!f.type.startsWith('image/')) { toast('이미지 파일만 올릴 수 있습니다.', 'warn'); continue; }
      try {
        const data = await resizeImage(f, 1400, 0.82);
        pendingPhotos.push(data);
      } catch (e) {
        toast(`‘${f.name}’ 사진을 읽지 못했습니다. JPG·PNG로 저장해 다시 시도해 주세요.`, 'error', 5000);
      }
    }
    if (pendingPhotos.length > 6) pendingPhotos = pendingPhotos.slice(0, 6);
    renderPhotoPreview();
  }

  function parseYouTube(url) {
    if (!url) return '';
    const m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{6,})/);
    if (m) return m[1];
    if (/^[\w-]{11}$/.test(url.trim())) return url.trim();
    return '';
  }

  async function savePost(e) {
    e.preventDefault();
    const err = $('#uploadError');
    err.hidden = true;
    const title = $('#postTitle').value.trim();
    const editId = $('#editId').value;
    const existing = editId ? db.posts.find((p) => p.id === editId) : null;

    if (!title) { err.textContent = '제목을 입력해 주세요.'; err.hidden = false; return; }

    let youtubeId = '', videoData = '';
    if (uploadKind === 'video') {
      const url = $('#videoUrl').value.trim();
      youtubeId = parseYouTube(url);
      if (url && !youtubeId) { err.textContent = '유튜브 주소를 확인해 주세요. (예: https://youtu.be/영상ID)'; err.hidden = false; return; }
      const vf = $('#videoFile').files[0];
      if (vf) {
        if (vf.size > 5 * 1024 * 1024) { err.textContent = '영상 파일은 5MB 이하만 저장할 수 있습니다. 큰 영상은 유튜브에 올린 뒤 링크를 붙여 주세요.'; err.hidden = false; return; }
        videoData = await fileToDataURL(vf);
      }
      if (!youtubeId && !videoData && !(existing && (existing.youtubeId || existing.videoData))) {
        err.textContent = '유튜브 주소를 넣거나 영상 파일을 선택해 주세요.'; err.hidden = false; return;
      }
    } else {
      if (!pendingPhotos.length) { err.textContent = '사진을 한 장 이상 선택해 주세요.'; err.hidden = false; return; }
    }

    const payload = {
      kind: uploadKind,
      year: Number($('#postYear').value),
      date: $('#postDate').value || '',
      title,
      desc: $('#postDesc').value.trim(),
      visibility: ($('input[name=visibility]:checked') || {}).value || 'public',
      youtubeId: uploadKind === 'video' ? (youtubeId || (existing && existing.youtubeId) || '') : '',
      videoData: uploadKind === 'video' ? (videoData || (existing && existing.videoData) || '') : '',
      photos: uploadKind === 'photo' ? pendingPhotos.slice() : []
    };

    if (existing) {
      Object.assign(existing, payload);
      const ok = save();
      closeModal('uploadModal');
      openDetail(existing.id);
      if (ok) toast('수정했습니다.');
    } else {
      const post = Object.assign({
        id: uid('p'), authorId: me().id, authorName: me().name, createdAt: nowISO()
      }, payload);
      db.posts.push(post);
      const ok = save();
      if (!ok) { db.posts.pop(); return; }
      closeModal('uploadModal');
      activeYear = 'all';
      renderChips();
      renderArchive();
      renderHomeArchive();
      toast('올렸습니다. 아카이브에 표시됩니다.');
    }
  }

  function fileToDataURL(file) {
    return new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.readAsDataURL(file);
    });
  }

  function deletePost(id) {
    const post = db.posts.find((p) => p.id === id);
    if (!post || !canManage(post)) return;
    askConfirm(`‘${post.title}’ 기록을 삭제할까요?\n삭제한 기록은 되돌릴 수 없습니다.`, () => {
      db.posts = db.posts.filter((p) => p.id !== id);
      save();
      closeModal('detailModal');
      renderChips(); renderArchive(); renderHomeArchive();
      if (currentView === 'admin') renderAdmin();
      toast('삭제했습니다.');
    });
  }

  /* ─────────── 로그인 ─────────── */
  function openLogin(msg) {
    $$('.tab').forEach((x) => x.classList.toggle('is-active', x.dataset.tab === 'login'));
    $$('.tab-pane').forEach((p) => { const on = p.dataset.pane === 'login'; p.classList.toggle('is-active', on); p.hidden = !on; });
    $('#loginError').hidden = true;
    $('#signupError').hidden = true;
    if (msg) {
      const el = $('#loginError');
      el.textContent = msg;
      el.classList.add('is-info');
      el.hidden = false;
    }
    openModal('loginModal');
  }

  function doLogin(email, pw) {
    const u = db.users.find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!u || u.pw !== pw) return { ok: false, msg: '이메일 또는 비밀번호가 맞지 않습니다.' };
    if (u.status !== 'approved') return { ok: false, msg: '아직 회장 승인을 기다리는 계정입니다. 승인 후 로그인할 수 있습니다.' };
    db.session = u.id;
    save();
    afterLogin(u);
    return { ok: true };
  }

  function afterLogin(u) {
    closeModal('loginModal');
    renderAuth();
    renderView(currentView);
    toast(`${u.name}${u.role === 'admin' ? ' 회장님' : ' 단원님'}, 반갑습니다.`);
  }

  /* ─────────── 단원 공간 ─────────── */
  let calYear = new Date().getFullYear();
  let calMonth = new Date().getMonth();

  function renderMembers() {
    const member = isMember();
    $('#membersLock').hidden = member;

    // 달력
    const first = new Date(calYear, calMonth, 1);
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const startDow = first.getDay();
    const today = new Date();
    const isThisMonth = today.getFullYear() === calYear && today.getMonth() === calMonth;
    const monthSchedules = db.schedules.filter((s) => {
      const d = new Date(s.date);
      return d.getFullYear() === calYear && d.getMonth() === calMonth;
    });

    let cells = WEEKDAY.map((w, i) => `<div class="cal-dow ${i === 0 ? 'sun' : ''}">${w}</div>`).join('');
    for (let i = 0; i < startDow; i++) cells += '<div class="cal-cell is-empty"></div>';
    for (let d = 1; d <= daysInMonth; d++) {
      const has = monthSchedules.some((s) => Number(String(s.date).split('-')[2]) === d);
      const isToday = isThisMonth && today.getDate() === d;
      cells += `<div class="cal-cell ${has ? 'has-event' : ''} ${isToday ? 'is-today' : ''} ${!member && has ? 'is-locked' : ''}">
        ${d}${has ? '<span class="cal-dot"></span>' : ''}
      </div>`;
    }
    $('#calendar').innerHTML = `
      <div class="cal-head">
        <span class="cal-month">${calYear}년 ${calMonth + 1}월</span>
        <div class="cal-nav">
          <button type="button" data-cal="-1" aria-label="이전 달">‹</button>
          <button type="button" data-cal="1" aria-label="다음 달">›</button>
        </div>
      </div>
      <div class="cal-grid">${cells}</div>`;

    // 일정
    const sorted = db.schedules.slice().sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
    $('#scheduleCount').textContent = member ? `${sorted.length}건` : '단원 공개';
    $('#scheduleList').innerHTML = sorted.map((s) => {
      const d = String(s.date).split('-');
      const upcoming = new Date(s.date) >= new Date(new Date().toDateString());
      return `<li class="schedule-item" style="${upcoming ? '' : 'opacity:.5'}">
        <div class="sc-date"><strong>${Number(d[2])}</strong><span>${Number(d[1])}월</span></div>
        <div class="sc-main">
          <strong>${member ? esc(s.title) : '단원 공개 일정'}</strong>
          <span>${member ? `${esc(s.time || '')}${s.place ? ' · ' + esc(s.place) : ''}${s.memo ? ' · ' + esc(s.memo) : ''}` : fmtDateKr(s.date) + ' · 로그인 후 확인'}</span>
        </div>
        ${isAdmin() ? `<button class="sc-del" type="button" data-del-schedule="${s.id}" aria-label="일정 삭제">✕</button>` : ''}
      </li>`;
    }).join('') || '<li class="dim" style="padding:14px 4px">등록된 일정이 없습니다.</li>';

    // 공지
    const notices = db.notices.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const visible = notices.filter((n) => n.isPublic || member);
    const hiddenCount = notices.length - visible.length;
    $('#noticeList').innerHTML = visible.map((n) => `
      <li class="notice-item ${n.isPublic ? '' : 'is-private'}">
        <div class="notice-main">
          <div class="notice-title">${n.isPublic ? '<span class="pin">공개</span>' : '<span class="pin">단원</span>'}${esc(n.title)}</div>
          <div class="notice-body">${esc(n.body)}</div>
          <div class="notice-meta">${esc(n.authorName)} · ${fmtDate(String(n.createdAt).slice(0, 10))}</div>
        </div>
        ${isAdmin() ? `<button class="notice-del" type="button" data-del-notice="${n.id}" aria-label="공지 삭제">✕</button>` : ''}
      </li>`).join('') || '<li class="dim" style="padding:14px 4px">등록된 공지가 없습니다.</li>';

    if (!member && hiddenCount > 0) {
      $('#noticeList').insertAdjacentHTML('beforeend',
        `<li class="notice-item is-private"><div class="notice-main"><div class="notice-body dim">단원 전용 공지 ${hiddenCount}건은 로그인 후 볼 수 있습니다.</div></div></li>`);
    }
  }

  /* ─────────── 관리자 ─────────── */
  function renderAdmin() {
    if (!isAdmin()) return;
    const pending = db.users.filter((u) => u.status === 'pending');
    const approved = db.users.filter((u) => u.status === 'approved');
    $('#statPending').textContent = pending.length;
    $('#statMembers').textContent = approved.filter((u) => u.role === 'member').length;
    $('#statPosts').textContent = db.posts.length;
    $('#statApps').textContent = db.applications.filter((a) => !a.handled).length;

    $('#memberList').innerHTML = db.users.slice().sort((a, b) => (a.status === 'pending' ? -1 : 1)).map((u) => `
      <li class="admin-row">
        <span class="who-badge ${u.role === 'admin' ? 'is-admin' : ''}" aria-hidden="true">${u.role === 'admin' ? '회' : '단'}</span>
        <span class="grow">
          <span class="name">${esc(u.name)} ${u.status === 'pending' ? '<span class="need">승인 대기</span>' : ''}</span>
          <span class="sub">${esc(u.email)} · ${esc(u.part || '')} · ${u.role === 'admin' ? '관리자' : '단원'} · 가입 ${fmtDate(u.joined)}</span>
        </span>
        <span class="acts">
          ${u.status === 'pending' ? `<button class="mini-btn solid" type="button" data-approve="${u.id}">승인</button>` : ''}
          ${u.id !== me().id ? `<button class="mini-btn" type="button" data-role="${u.id}">${u.role === 'admin' ? '단원으로' : '관리자로'}</button>` : ''}
          ${u.id !== me().id ? `<button class="mini-btn del" type="button" data-del-user="${u.id}">삭제</button>` : ''}
        </span>
      </li>`).join('');

    $('#inviteList').innerHTML = db.invites.map((i) => `
      <li class="admin-row">
        <span class="grow">
          <span class="name" style="font-family:monospace;letter-spacing:.06em">${esc(i.code)}</span>
          <span class="sub">${esc(i.label || '')} · 사용 ${i.uses || 0}회 · ${i.active ? '사용 중' : '중지됨'}</span>
        </span>
        <span class="acts">
          <button class="mini-btn" type="button" data-invite-toggle="${esc(i.code)}">${i.active ? '중지' : '다시 사용'}</button>
          <button class="mini-btn del" type="button" data-invite-del="${esc(i.code)}">삭제</button>
        </span>
      </li>`).join('') || '<li class="admin-row dim">초대코드가 없습니다. 새 코드를 추가해 주세요.</li>';

    $('#postAdminList').innerHTML = db.posts.slice().sort((a, b) => (b.year - a.year)).map((p) => `
      <li class="admin-row">
        <span class="grow">
          <span class="name">${esc(p.title)}</span>
          <span class="sub">${p.year}년 · ${KIND_LABEL[p.kind]} · ${VIS_LABEL[p.visibility]} · ${esc(p.authorName || '')}</span>
        </span>
        <span class="acts">
          <button class="mini-btn" type="button" data-admin-edit="${p.id}">수정</button>
          <button class="mini-btn del" type="button" data-del="${p.id}">삭제</button>
        </span>
      </li>`).join('') || '<li class="admin-row dim">게시물이 없습니다.</li>';

    $('#appList').innerHTML = db.applications.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((a) => `
      <li class="admin-row">
        <span class="grow">
          <span class="name">${esc(a.name)} <span class="sub">· ${esc(a.grade)} · ${esc(a.part || '-')} · ${esc(a.phone)}</span></span>
          <span class="sub">${a.email ? esc(a.email) + ' · ' : ''}${fmtDate(String(a.createdAt).slice(0, 10))}${a.note ? ' · “' + esc(a.note) + '”' : ''}</span>
        </span>
        <span class="acts">
          ${a.handled ? '<span class="mini-btn" style="pointer-events:none;opacity:.7">확인함</span>' : `<button class="mini-btn solid" type="button" data-app-done="${a.id}">확인</button>`}
          <button class="mini-btn del" type="button" data-app-del="${a.id}">삭제</button>
        </span>
      </li>`).join('') || '<li class="admin-row dim">아직 들어온 문의가 없습니다.</li>';
  }

  /* ─────────── 이벤트 ─────────── */
  function bind() {
    // 내비게이션
    $('#menuBtn').addEventListener('click', () => {
      const open = $('#nav').classList.toggle('is-open');
      $('#menuBtn').setAttribute('aria-expanded', String(open));
    });
    window.addEventListener('scroll', () => {
      $('#siteHeader').classList.toggle('is-scrolled', window.scrollY > 8);
    }, { passive: true });

    // 로그인
    $('#loginBtn').addEventListener('click', () => openLogin());
    const navAuthBtn = $('#navAuthBtn');
    if (navAuthBtn) navAuthBtn.addEventListener('click', () => {
      $('#nav').classList.remove('is-open');
      $('#menuBtn').setAttribute('aria-expanded', 'false');
      if (me()) $('#logoutBtn').click(); else openLogin();
    });
    $('#membersLoginBtn').addEventListener('click', () => openLogin('단원 공간은 로그인 후 이용할 수 있습니다.'));
    $('#logoutBtn').addEventListener('click', () => {
      db.session = null; save(); renderAuth();
      if (currentView === 'admin') { location.hash = '#/home'; }
      renderView(currentView);
      toast('로그아웃했습니다.');
    });
    $$('.tab').forEach((t) => t.addEventListener('click', () => {
      $$('.tab').forEach((x) => x.classList.toggle('is-active', x === t));
      $$('.tab-pane').forEach((p) => {
        const on = p.dataset.pane === t.dataset.tab;
        p.classList.toggle('is-active', on);
        p.hidden = !on;
      });
    }));

    $('#loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = doLogin($('#loginEmail').value, $('#loginPw').value);
      if (!res.ok) {
        const el = $('#loginError');
        el.textContent = res.msg;
        el.classList.remove('is-info');
        el.hidden = false;
      }
    });

    $('#signupForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const err = $('#signupError');
      err.hidden = true;
      const name = $('#suName').value.trim();
      const email = $('#suEmail').value.trim();
      const pw = $('#suPw').value;
      const code = $('#suCode').value.trim().toUpperCase();
      if (!name || !email) { err.textContent = '이름과 이메일을 입력해 주세요.'; err.hidden = false; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = '이메일 형식을 확인해 주세요.'; err.hidden = false; return; }
      if (pw.length < 4) { err.textContent = '비밀번호는 4자 이상으로 정해 주세요.'; err.hidden = false; return; }
      if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) { err.textContent = '이미 등록된 이메일입니다. 로그인해 주세요.'; err.hidden = false; return; }
      const inv = db.invites.find((i) => i.code === code && i.active);
      if (!inv) { err.textContent = '초대코드가 맞지 않거나 사용이 중지되었습니다. 회장에게 문의해 주세요.'; err.hidden = false; return; }
      db.users.push({ id: uid('u'), name, email, pw, role: 'member', part: $('#suPart').value, status: 'pending', joined: new Date().toISOString().slice(0, 10) });
      inv.uses = (inv.uses || 0) + 1;
      save();
      closeModal('loginModal');
      toast('가입 신청했습니다. 회장 승인 후 로그인할 수 있습니다.', 'warn', 4500);
      $('#signupForm').reset();
    });

    $('#demoAdmin').addEventListener('click', () => {
      const r = doLogin('president@papasingers.kr', '1234');
      if (r.ok) location.hash = '#/admin';
    });
    $('#demoMember').addEventListener('click', () => doLogin('member@papasingers.kr', '1234'));

    // 아카이브
    $('#uploadBtn').addEventListener('click', () => openUpload(null));
    document.addEventListener('click', (e) => {
      const up = e.target.closest('[data-action="upload"]');
      if (up) openUpload(null);
      const chip = e.target.closest('[data-year]');
      if (chip) { activeYear = chip.dataset.year; renderChips(); renderArchive(); }
      const card = e.target.closest('[data-post]');
      if (card) openDetail(card.dataset.post);
      const del = e.target.closest('[data-del]');
      if (del) deletePost(del.dataset.del);
      const edit = e.target.closest('[data-edit], [data-admin-edit]');
      if (edit) {
        const id = edit.dataset.edit || edit.dataset.adminEdit;
        const post = db.posts.find((p) => p.id === id);
        if (post) { closeModal('detailModal'); openUpload(post); }
      }
      const cal = e.target.closest('[data-cal]');
      if (cal) {
        calMonth += Number(cal.dataset.cal);
        if (calMonth < 0) { calMonth = 11; calYear--; }
        if (calMonth > 11) { calMonth = 0; calYear++; }
        renderMembers();
      }
      const delSch = e.target.closest('[data-del-schedule]');
      if (delSch) {
        const s = db.schedules.find((x) => x.id === delSch.dataset.delSchedule);
        if (s) askConfirm(`‘${s.title}’ 일정을 삭제할까요?`, () => {
          db.schedules = db.schedules.filter((x) => x.id !== s.id); save(); renderMembers();
        });
      }
      const delNo = e.target.closest('[data-del-notice]');
      if (delNo) {
        const n = db.notices.find((x) => x.id === delNo.dataset.delNotice);
        if (n) askConfirm('이 공지를 삭제할까요?', () => {
          db.notices = db.notices.filter((x) => x.id !== n.id); save(); renderMembers();
        });
      }
      const ap = e.target.closest('[data-approve]');
      if (ap) {
        const u = db.users.find((x) => x.id === ap.dataset.approve);
        if (u) { u.status = 'approved'; save(); renderAdmin(); toast(`${u.name} 단원을 승인했습니다.`); }
      }
      const role = e.target.closest('[data-role]');
      if (role) {
        const u = db.users.find((x) => x.id === role.dataset.role);
        if (u) { u.role = u.role === 'admin' ? 'member' : 'admin'; save(); renderAdmin(); toast('권한을 변경했습니다.'); renderAuth(); }
      }
      const du = e.target.closest('[data-del-user]');
      if (du) {
        const u = db.users.find((x) => x.id === du.dataset.delUser);
        if (u) askConfirm(`${u.name} 회원을 삭제할까요?`, () => {
          db.users = db.users.filter((x) => x.id !== u.id); save(); renderAdmin(); renderMembers();
        });
      }
      const it = e.target.closest('[data-invite-toggle]');
      if (it) {
        const inv = db.invites.find((x) => x.code === it.dataset.inviteToggle);
        if (inv) { inv.active = !inv.active; save(); renderAdmin(); }
      }
      const idel = e.target.closest('[data-invite-del]');
      if (idel) {
        const code = idel.dataset.inviteDel;
        askConfirm(`초대코드 ${code}를 삭제할까요?`, () => {
          db.invites = db.invites.filter((x) => x.code !== code); save(); renderAdmin();
        });
      }
      const ad = e.target.closest('[data-app-done]');
      if (ad) {
        const a = db.applications.find((x) => x.id === ad.dataset.appDone);
        if (a) { a.handled = true; save(); renderAdmin(); }
      }
      const adel = e.target.closest('[data-app-del]');
      if (adel) {
        db.applications = db.applications.filter((x) => x.id !== adel.dataset.appDel); save(); renderAdmin();
      }
      const rp = e.target.closest('[data-remove-photo]');
      if (rp) { pendingPhotos.splice(Number(rp.dataset.removePhoto), 1); renderPhotoPreview(); }
    });

    $('#archiveSearch').addEventListener('input', (e) => { searchTerm = e.target.value; renderArchive(); });

    // 업로드 폼
    $$('.seg-btn').forEach((b) => b.addEventListener('click', () => setUploadKind(b.dataset.kind)));
    $('#photoInput').addEventListener('change', (e) => handlePhotoFiles(e.target.files));
    $('#videoFile').addEventListener('change', (e) => {
      const f = e.target.files[0];
      $('#videoPreview').innerHTML = f ? `<span class="preview-chip">${esc(f.name)} · ${(f.size / 1024 / 1024).toFixed(1)}MB</span>` : '';
    });
    $('#uploadForm').addEventListener('submit', savePost);

    // 가입 문의
    $('#joinForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#jName').value.trim();
      const grade = $('#jGrade').value;
      const phone = $('#jPhone').value.trim();
      const agree = $('#jAgree').checked;
      if (!name || !grade || !phone) { toast('이름·자녀 학년·연락처를 모두 입력해 주세요.', 'warn'); return; }
      if (!agree) { toast('연락을 위한 개인정보 확인에 동의해 주세요.', 'warn'); return; }
      const app = {
        id: uid('a'), name, grade, phone,
        email: $('#jEmail').value.trim(),
        part: $('#jPart').value,
        note: $('#jNote').value.trim(),
        createdAt: nowISO(), handled: false
      };
      db.applications.push(app);
      save();
      $('#joinSuccessMsg').textContent = `${name}님, 문의가 접수되었습니다. 회장이 확인 후 ${phone}로 연락드리겠습니다.`;
      $('#joinForm').hidden = true;
      $('#joinSuccess').hidden = false;
      $('#joinSuccess').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    $('#joinAgain').addEventListener('click', () => {
      $('#joinForm').reset();
      $('#joinForm').hidden = false;
      $('#joinSuccess').hidden = true;
    });

    // 관리자: 일정/공지/초대코드/데이터
    $('#addScheduleBtn').addEventListener('click', () => {
      $('#scheduleError').hidden = true;
      $('#scheduleForm').reset();
      openModal('promptModal');
    });
    $('#scheduleForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = $('#scTitle').value.trim();
      const date = $('#scDate').value;
      if (!title || !date) { $('#scheduleError').textContent = '제목과 날짜를 입력해 주세요.'; $('#scheduleError').hidden = false; return; }
      db.schedules.push({ id: uid('s'), title, date, time: $('#scTime').value, place: $('#scPlace').value.trim(), memo: $('#scMemo').value.trim() });
      save(); closeModal('promptModal'); renderMembers(); renderAdmin();
      toast('일정을 추가했습니다.');
    });

    $('#addNoticeBtn').addEventListener('click', () => {
      $('#noticeError').hidden = true;
      $('#noticeForm').reset();
      openModal('noticeModal');
    });
    $('#noticeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = $('#ntTitle').value.trim();
      const body = $('#ntBody').value.trim();
      if (!title || !body) { $('#noticeError').textContent = '제목과 내용을 입력해 주세요.'; $('#noticeError').hidden = false; return; }
      db.notices.push({ id: uid('n'), title, body, isPublic: $('#ntPublic').checked, authorName: me().name, createdAt: nowISO() });
      save(); closeModal('noticeModal'); renderMembers(); renderAdmin();
      toast('공지를 등록했습니다.');
    });

    $('#inviteForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const code = $('#inviteCode').value.trim().toUpperCase().replace(/\s/g, '');
      const label = $('#inviteLabel').value.trim();
      if (code.length < 4) { toast('초대코드는 4자 이상으로 만들어 주세요.', 'warn'); return; }
      if (db.invites.some((i) => i.code === code)) { toast('이미 있는 코드입니다.', 'warn'); return; }
      db.invites.push({ code, label, active: true, uses: 0, created: new Date().toISOString().slice(0, 10) });
      save(); $('#inviteForm').reset(); renderAdmin();
      toast(`초대코드 ${code}를 만들었습니다.`);
    });

    $('#exportBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `papasingers-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      toast('백업 파일을 내려받았습니다.');
    });
    $('#importInput').addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const data = JSON.parse(String(r.result));
          if (!data || !Array.isArray(data.users) || !Array.isArray(data.posts)) throw new Error('bad');
          db = data; save(); renderAuth(); renderView(currentView); renderAdmin();
          toast('가져왔습니다.');
        } catch (err) { toast('이 파일은 이 사이트의 백업 파일이 아닙니다.', 'error'); }
      };
      r.readAsText(f);
    });
    $('#resetBtn').addEventListener('click', () => {
      askConfirm('데모 데이터로 초기화할까요?\n올린 사진·공지·회원 정보가 모두 사라집니다.', () => {
        db = seed(); save(); renderAuth(); renderChips(); renderArchive();
        if (currentView === 'admin') renderAdmin();
        toast('데모 데이터로 초기화했습니다.');
      }, '초기화');
    });

    window.addEventListener('hashchange', route);
  }

  /* ─────────── 시작 ─────────── */
  load();
  if (db.session && !me()) db.session = null;
  bind();
  renderAuth();
  route();
  if (!persistOK) {
    toast('이 브라우저에서는 저장이 막혀 있어 새로 고치면 데이터가 사라집니다. 폴더에서 로컬 서버로 열면 저장됩니다.', 'warn', 7000);
  }
})();
