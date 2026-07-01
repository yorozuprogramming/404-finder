/* ============================================
   404 Finder - Main Application Logic
   ============================================ */

(function() {
  'use strict';

  // ---- State ----
  let searchCount = 0;
  let lastVariant = -1;

  // ---- DOM Elements ----
  const searchForm = document.getElementById('searchForm');
  const searchInput = document.getElementById('searchInput');
  const contentArea = document.getElementById('contentArea');
  const welcomeScreen = document.getElementById('welcomeScreen');
  const errorDisplay = document.getElementById('errorDisplay');
  const loadingBar = document.getElementById('loadingBar');
  const loadingProgress = document.getElementById('loadingProgress');
  const tabTitle = document.getElementById('tabTitle');
  const statusText = document.getElementById('statusText');
  const lockIcon = document.getElementById('lockIcon');
  const refreshBtn = document.getElementById('refreshBtn');
  const searchCountEl = document.getElementById('searchCount');
  const failCountEl = document.getElementById('failCount');

  // ---- Random Image URLs (from picsum.photos, always accessible) ----
  function getRandomImageUrl() {
    const id = Math.floor(Math.random() * 1000) + 1;
    return `https://picsum.photos/id/${id}/360/360`;
  }

  // ---- Error Messages Pool ----
  const errorMessages = [
    { main: 'ページが見つかりません', detail: 'お探しのページは、移動または削除された可能性があります。あるいは、最初から存在しなかったかもしれません。' },
    { main: 'このページは存在しません', detail: 'URLに誤りがないか確認してください。たぶん誤りはありませんが、ページは存在しません。' },
    { main: 'どこにも見つかりません', detail: 'サーバーの隅々まで探しましたが、何も見つかりませんでした。ごめんなさい。' },
    { main: 'ここには何もありません', detail: 'まるで砂漠のように、ここには何もありません。水もWi-Fiもありません。' },
    { main: '迷子になりました', detail: 'あなたも迷子、このページも迷子。みんな迷子です。' },
    { main: 'ページが逃げました', detail: 'お探しのページは恐怖のあまり逃げ出しました。現在捜索中です。' },
    { main: 'ページは旅に出ました', detail: 'お探しのページは自分探しの旅に出ています。帰ってくるかは不明です。' },
    { main: 'ページが見つかりませんでした', detail: 'インターネットの裏側まで探しましたが、見つかりませんでした。' },
    { main: 'アクセスが拒否されました（嘘です）', detail: '本当はページが存在しないだけです。でも「拒否」って言った方がかっこいいでしょ？' },
    { main: 'ページは昼寝中です', detail: 'お探しのページは現在お休み中です。起きる予定はありません。' },
    { main: 'ページが蒸発しました', detail: '高温により、このページは完全に蒸発しました。痕跡も残っていません。' },
    { main: 'ブラックホールに吸い込まれました', detail: 'お探しのページは事象の地平線の向こう側に消えました。取り戻す方法はありません。' },
  ];

  const terminalMessages = [
    { query: '', lines: [] } // placeholder, built dynamically
  ];

  const cuteEmojis = ['😿', '🥺', '😭', '🙀', '💔', '🫠', '😵‍💫', '🦕'];
  const cuteFaces = [
    ['(╥﹏╥)', '(；ω；)', '(T_T)', '(>_<)'],
    ['(´;ω;`)', '(ノД`)', '(πーπ)', '(｡•́︿•̀｡)'],
    ['щ(ಥДಥщ)', '(ಥ_ಥ)', '(´°̥̥̥̥̥̥̥̥ω°̥̥̥̥̥̥̥̥`)', '( ´_ゝ`)'],
  ];

  const constructionIcons = ['🚧', '⚠️', '🔨', '🏗️', '🛠️', '🦺'];
  const spaceIcons = ['🧑‍🚀', '👩‍🚀', '🛸', '🌌', '🪐', '🚀'];

  // ---- Search Suggestions (shown in URL bar) ----
  const urlPrefixes = [
    'https://www.', 'https://', 'http://', 'https://api.', 'https://cdn.'
  ];
  const urlSuffixes = [
    '.com', '.jp', '.net', '.org', '.io', '.dev', '.app', '.co.jp'
  ];

  function buildFakeUrl(query) {
    const clean = query.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-\u3000-\u9fff\uff00-\uffef]/gi, '');
    const prefix = urlPrefixes[Math.floor(Math.random() * urlPrefixes.length)];
    const suffix = urlSuffixes[Math.floor(Math.random() * urlSuffixes.length)];
    return `${prefix}${clean || 'undefined'}${suffix}/404`;
  }

  // ---- Variant Renderers ----

  function renderGlitch(msg, imgUrl) {
    return `
      <div class="error-variant-glitch">
        <img src="${imgUrl}" class="error-image" alt="404 image" onerror="this.style.display='none'">
        <div class="error-code">404</div>
        <div class="error-message">${msg.main}</div>
        <div class="error-detail">${msg.detail}</div>
        <button class="retry-btn" onclick="window.__404retry()">もう一度検索する（結果は変わりません）</button>
      </div>
    `;
  }

  function renderSpace(msg, imgUrl) {
    const icon = spaceIcons[Math.floor(Math.random() * spaceIcons.length)];
    let stars = '';
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * 200;
      const y = Math.random() * 200;
      const delay = Math.random() * 2;
      const size = 1 + Math.random() * 3;
      stars += `<div class="star" style="left:${x}px;top:${y}px;width:${size}px;height:${size}px;animation-delay:${delay}s"></div>`;
    }
    return `
      <div class="error-variant-space">
        <div class="space-scene">
          <div class="stars">${stars}</div>
          <div class="astronaut">${icon}</div>
        </div>
        <img src="${imgUrl}" class="error-image" alt="404 image" onerror="this.style.display='none'" style="width:140px;height:140px;border-radius:50%;border:3px solid #667eea">
        <div class="error-code">404</div>
        <div class="error-message">${msg.main}</div>
        <div class="error-detail">「宇宙は広い。しかし、お探しのページは見つからない。」</div>
        <button class="retry-btn" onclick="window.__404retry()">宇宙の果てまで検索する</button>
      </div>
    `;
  }

  function renderTerminal(msg, query) {
    const timestamp = new Date().toISOString();
    const fakeIp = `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;
    const lines = [
      { text: `$ curl -I "${query}"`, cls: '', delay: 0 },
      { text: `Connecting to ${fakeIp}:443...`, cls: 'dim', delay: 200 },
      { text: `Connected. Sending request...`, cls: 'dim', delay: 500 },
      { text: ``, cls: '', delay: 700 },
      { text: `HTTP/1.1 404 Not Found`, cls: 'error-text', delay: 900 },
      { text: `Date: ${timestamp}`, cls: 'dim', delay: 1000 },
      { text: `Server: 404-Finder/4.0.4`, cls: 'dim', delay: 1100 },
      { text: `Content-Type: text/html; charset=UTF-8`, cls: 'dim', delay: 1200 },
      { text: `X-Powered-By: Disappointment`, cls: 'warning-text', delay: 1350 },
      { text: `X-Page-Status: Gone-Forever`, cls: 'warning-text', delay: 1500 },
      { text: ``, cls: '', delay: 1600 },
      { text: `ERROR: ${msg.main}`, cls: 'error-text', delay: 1800 },
      { text: `DETAIL: ${msg.detail}`, cls: '', delay: 2100 },
      { text: ``, cls: '', delay: 2300 },
      { text: `$ _`, cls: '', delay: 2500, cursor: true },
    ];

    let linesHtml = '';
    lines.forEach((l, i) => {
      if (l.cursor) {
        linesHtml += `<div class="terminal-line" style="animation-delay:${l.delay}ms">$ <span class="cursor-blink"></span></div>`;
      } else {
        linesHtml += `<div class="terminal-line ${l.cls}" style="animation-delay:${l.delay}ms">${escapeHtml(l.text)}</div>`;
      }
    });

    return `
      <div class="error-variant-terminal">
        <div class="terminal-window">
          <div class="terminal-header">
            <span style="color:#ff5f57">●</span>
            <span style="color:#febc2e">●</span>
            <span style="color:#28c840">●</span>
            <span style="margin-left:8px">bash — 404-finder</span>
          </div>
          <div class="terminal-body">
            ${linesHtml}
          </div>
        </div>
      </div>
    `;
  }

  function renderCute(msg, imgUrl) {
    const emoji = cuteEmojis[Math.floor(Math.random() * cuteEmojis.length)];
    const faceSet = cuteFaces[Math.floor(Math.random() * cuteFaces.length)];
    const facesHtml = faceSet.map(f => `<span class="cute-face">${f}</span>`).join('');

    return `
      <div class="error-variant-cute">
        <div class="cute-emoji">${emoji}</div>
        <img src="${imgUrl}" class="error-image" alt="404 image" onerror="this.style.display='none'" style="border-radius:50%;border:3px solid #c084fc">
        <div class="error-code">404</div>
        <div class="error-message">${msg.main}</div>
        <div class="error-detail">${msg.detail}</div>
        <div class="cute-faces">${facesHtml}</div>
        <button class="retry-btn" onclick="window.__404retry()">泣きながらもう一度検索する</button>
      </div>
    `;
  }

  function renderRetro(msg, imgUrl) {
    const retroEmojis = ['👾', '🕹️', '💀', '🎮', '📺'];
    const emoji = retroEmojis[Math.floor(Math.random() * retroEmojis.length)];
    return `
      <div class="error-variant-retro">
        <div class="retro-container">
          <div class="retro-emoji">${emoji}</div>
          <img src="${imgUrl}" class="error-image" alt="404 image" onerror="this.style.display='none'" style="border-radius:4px;image-rendering:pixelated;width:140px;height:140px">
          <div class="error-code">404</div>
          <div class="error-message">${msg.main}</div>
          <div class="retro-bar"></div>
          <div class="error-detail">
            PRESS F5 TO CONTINUE...<br>
            PRESS ALT+F4 TO GIVE UP...<br>
            <br>
            ${msg.detail}
          </div>
        </div>
      </div>
    `;
  }

  function renderElegant(msg, imgUrl) {
    return `
      <div class="error-variant-elegant">
        <div class="elegant-line"></div>
        <img src="${imgUrl}" class="error-image" alt="404 image" onerror="this.style.display='none'" style="border-radius:50%;width:120px;height:120px;border:1px solid rgba(255,255,255,0.1)">
        <div class="error-code">404</div>
        <div class="error-message">${msg.main}</div>
        <div class="elegant-line-bottom"></div>
        <div class="error-detail">${msg.detail}</div>
        <button class="retry-btn" onclick="window.__404retry()">再検索</button>
      </div>
    `;
  }

  function renderConstruction(msg, imgUrl) {
    const icon = constructionIcons[Math.floor(Math.random() * constructionIcons.length)];
    return `
      <div class="error-variant-construction">
        <div class="construction-icon">${icon}</div>
        <img src="${imgUrl}" class="error-image" alt="404 image" onerror="this.style.display='none'">
        <div class="error-code">404</div>
        <div class="error-message">${msg.main}</div>
        <div class="caution-tape">⚠️ CAUTION — PAGE NOT FOUND — CAUTION ⚠️</div>
        <button class="retry-btn" onclick="window.__404retry()" style="margin-top:20px">工事が終わるまで待つ（永遠に）</button>
      </div>
    `;
  }

  function renderMatrix(msg, imgUrl) {
    // Generate matrix rain columns
    const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789404';
    let columns = '';
    for (let i = 0; i < 30; i++) {
      const left = Math.random() * 100;
      const duration = 3 + Math.random() * 5;
      const delay = Math.random() * 5;
      let text = '';
      const len = 10 + Math.floor(Math.random() * 20);
      for (let j = 0; j < len; j++) {
        text += chars[Math.floor(Math.random() * chars.length)];
      }
      columns += `<div class="matrix-column" style="left:${left}%;animation-duration:${duration}s;animation-delay:${delay}s">${text}</div>`;
    }

    return `
      <div class="error-variant-matrix">
        <div class="matrix-rain">${columns}</div>
        <div class="matrix-content">
          <img src="${imgUrl}" class="error-image" alt="404 image" onerror="this.style.display='none'" style="border-radius:4px;border:2px solid #00ff41;opacity:0.8;mix-blend-mode:screen">
          <div class="error-code">404</div>
          <div class="error-message">${msg.main}</div>
          <div class="error-detail">${msg.detail}<br><br>[ SYSTEM FAILURE: PAGE_NOT_FOUND ]</div>
          <button class="retry-btn" onclick="window.__404retry()" style="border-color:#00ff41;color:#00ff41">レッドピルを飲む</button>
        </div>
      </div>
    `;
  }

  // ---- All Variants ----
  const variants = [
    { name: 'glitch', render: renderGlitch, needsImg: true },
    { name: 'space', render: renderSpace, needsImg: true },
    { name: 'terminal', render: renderTerminal, needsImg: false },
    { name: 'cute', render: renderCute, needsImg: true },
    { name: 'retro', render: renderRetro, needsImg: true },
    { name: 'elegant', render: renderElegant, needsImg: true },
    { name: 'construction', render: renderConstruction, needsImg: true },
    { name: 'matrix', render: renderMatrix, needsImg: true },
  ];

  // ---- Utility ----
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function getRandomMsg() {
    return errorMessages[Math.floor(Math.random() * errorMessages.length)];
  }

  function getRandomVariant() {
    let idx;
    do {
      idx = Math.floor(Math.random() * variants.length);
    } while (idx === lastVariant && variants.length > 1);
    lastVariant = idx;
    return variants[idx];
  }

  // ---- Loading Animation ----
  function simulateLoading() {
    return new Promise(resolve => {
      loadingBar.classList.add('active');
      loadingProgress.style.width = '0%';
      statusText.textContent = 'ページを読み込み中...';

      const steps = [
        { width: '30%', delay: 200 },
        { width: '55%', delay: 500 },
        { width: '70%', delay: 800 },
        { width: '85%', delay: 1200 },
        { width: '92%', delay: 1600 },
        { width: '100%', delay: 1900 },
      ];

      steps.forEach(step => {
        setTimeout(() => {
          loadingProgress.style.width = step.width;
        }, step.delay);
      });

      // Status text changes
      setTimeout(() => { statusText.textContent = 'DNS解決中...'; }, 200);
      setTimeout(() => { statusText.textContent = 'サーバーに接続中...'; }, 600);
      setTimeout(() => { statusText.textContent = 'レスポンスを待機中...'; }, 1000);
      setTimeout(() => { statusText.textContent = '404 - ページが見つかりません'; }, 1800);

      setTimeout(() => {
        loadingBar.classList.remove('active');
        loadingProgress.style.width = '0%';
        resolve();
      }, 2200);
    });
  }

  // ---- Perform Search ----
  async function performSearch(query) {
    if (!query.trim()) return;

    searchCount++;
    searchCountEl.textContent = searchCount;
    failCountEl.textContent = searchCount;

    // Update URL bar
    const fakeUrl = buildFakeUrl(query);
    searchInput.value = fakeUrl;

    // Update tab title
    tabTitle.textContent = `404 - ${query.slice(0, 20)}`;

    // Lock icon to broken
    lockIcon.textContent = '⚠️';

    // Hide welcome, show loading
    welcomeScreen.style.display = 'none';
    errorDisplay.style.display = 'none';

    await simulateLoading();

    // Pick random variant and message
    const variant = getRandomVariant();
    const msg = getRandomMsg();
    const imgUrl = getRandomImageUrl();

    // Render
    if (variant.name === 'terminal') {
      errorDisplay.innerHTML = variant.render(msg, query);
    } else {
      errorDisplay.innerHTML = variant.render(msg, imgUrl);
    }

    errorDisplay.style.display = 'flex';

    // Re-trigger animation
    errorDisplay.style.animation = 'none';
    errorDisplay.offsetHeight; // force reflow
    errorDisplay.style.animation = '';
  }

  // ---- Event: Form Submit ----
  searchForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const query = searchInput.value;
    performSearch(query);
  });

  // ---- Event: Refresh ----
  refreshBtn.addEventListener('click', function() {
    if (errorDisplay.style.display !== 'none') {
      const currentQuery = searchInput.value;
      performSearch(currentQuery || '再読み込み');
    }
  });

  // ---- Global retry function ----
  window.__404retry = function() {
    searchInput.value = '';
    searchInput.focus();
    welcomeScreen.style.display = 'flex';
    errorDisplay.style.display = 'none';
    tabTitle.textContent = '404 Finder';
    lockIcon.textContent = '🔒';
    statusText.textContent = '準備完了';
  };

  // ---- Fun placeholder rotation ----
  const placeholders = [
    'google.com を検索...',
    'なんでも検索してみてください...',
    '幸せの青い鳥 を検索...',
    'https://example.com',
    '人生の意味 を検索...',
    '明日の天気 を検索...',
    '美味しいラーメン屋 を検索...',
    '存在しないページ を検索...',
    '404の出ないサイト を検索...',
    'ChatGPTの弱点 を検索...',
  ];

  let placeholderIdx = 0;
  setInterval(() => {
    if (document.activeElement !== searchInput) {
      placeholderIdx = (placeholderIdx + 1) % placeholders.length;
      searchInput.placeholder = placeholders[placeholderIdx];
    }
  }, 3000);

  // ---- Focus search on load ----
  searchInput.focus();

})();
