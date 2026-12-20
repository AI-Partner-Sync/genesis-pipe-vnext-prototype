/* Genesis Pipe vNext — Agent-Wearable Sanctuary Prototype
   Vanilla ES6, zero external dependencies, offline & MCP App ready. */

(() => {
  'use strict';

  const STORAGE_KEY = 'genesis_pipe_vnext_vault_v1';

  const INITIAL_STATE = {
    slot: 'ember',
    activeView: 'alchemy',
    activeAgent: 'muse',
    soundEnabled: true,
    silenceMode: false,
    selectedUbId: 'ub-1',
    todayFuel: 2,
    todayIntent: '急がず、今日いちばん大切な一行だけを静かに形にする。',
    noonPulse: '',
    nightBodyState: 'calm',
    nightFact: '迷いながらも、核心の設計に30分向き合えた。',
    nightAnchor: '23時前に画面を閉じ、温かい飲み物を飲んで眠る。',
    agentKeys: {
      muse: 'summary_only',
      antigravity: 'summary_only',
      'claude-code': 'summary_only'
    },
    unlockedPromptAgents: {},
    ubs: [
      {
        id: 'ub-1',
        recordedAt: '2026-11-18',
        rawQuote: 'また完璧に整えてから出そうとして、3週間も公開ボタンの前で止まってしまった。準備不足だと思われるのが怖い。',
        fact: '新しい提案の公開を3週間見送った',
        charge: 8,
        initialCharge: 8,
        state: 'OPEN_PAIN',
        newMeaning: '',
        groundingStep: '',
        evaporatedAt: null,
        seeds: [
          '慎重に温めたおかげで、今は削ぎ落とす軸がはっきり見えている',
          '完璧さより「まず届ける」を選べる段階へ、もう進んでいる',
          'あの足踏みがあったから、本当に伝えたい一行に辿り着いた'
        ]
      },
      {
        id: 'ub-2',
        recordedAt: '2026-12-03',
        rawQuote: '周囲の期待に応えようとしすぎて、本当は休みたいのに「大丈夫です」と反射で引き受けてしまった。',
        fact: '余白がない状態で追加の依頼を引き受けた',
        charge: 6,
        initialCharge: 6,
        state: 'OPEN_PAIN',
        newMeaning: '',
        groundingStep: '',
        evaporatedAt: null,
        seeds: [
          '断ることは冷たさではなく、質と身体を守る誠実さだと今は知っている',
          '境界線を引く練習の1回目だった。次は5秒立ち止まって答えられる',
          'もうクリア済みの課題。「一度確認してから返事する」が身についている'
        ]
      },
      {
        id: 'ub-3',
        recordedAt: '2026-10-27',
        rawQuote: '人前での発表で言葉に詰まった数秒を思い出すと、まだ胸の奥が少し重くなる。',
        fact: '発表の途中で数秒間、言葉に詰まった',
        charge: 0,
        initialCharge: 7,
        state: 'CRYSTALLIZED',
        newMeaning: 'あの沈黙があったから、台本ではなく自分の言葉で話す強さが育った。もうクリア済みの1ページ。',
        groundingStep: '次の場では冒頭の1分だけメモを伏せて話す',
        evaporatedAt: '2026-12-14',
        seeds: [
          'あの沈黙があったから、自分の言葉で話す強さが育った',
          'もうクリア済みの通過点。今は間合いを味方にできている'
        ]
      }
    ]
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(INITIAL_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(INITIAL_STATE),
        ...parsed,
        agentKeys: { ...INITIAL_STATE.agentKeys, ...(parsed.agentKeys || {}) },
        ubs: Array.isArray(parsed.ubs) && parsed.ubs.length ? parsed.ubs : structuredClone(INITIAL_STATE.ubs)
      };
    } catch {
      return structuredClone(INITIAL_STATE);
    }
  }

  let state = loadState();
  let isEvaporating = false;
  let evapProgress = 0; // 0..1
  let evapRafId = null;
  let chimePlayedThisRun = false;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in private mode
    }
  }

  function getSelectedUb() {
    return state.ubs.find((u) => u.id === state.selectedUbId) || state.ubs[0];
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* =========================================================
     WEB AUDIO: SINGLE WATER-REFRACTED HARMONIC CHIME
     ========================================================= */
  let audioCtx = null;

  function playCrystalChime() {
    if (!state.soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const master = audioCtx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.11, now + 0.09);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);
      master.connect(audioCtx.destination);

      // Gentle pure intervals: C5 (523.25Hz) + G5 (783.99Hz) + delicate D6 shimmer
      const freqs = [
        { f: 523.25, gain: 0.65 },
        { f: 783.99, gain: 0.22 },
        { f: 1174.66, gain: 0.08 }
      ];

      freqs.forEach(({ f, gain }) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(gain, now);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 4.3);
      });
    } catch {
      // Audio playback blocked or unavailable
    }
  }

  /* =========================================================
     AMBIENT BACKGROUND STARLIGHT CANVAS
     ========================================================= */
  function initAmbientStars() {
    const canvas = document.getElementById('ambient-stars');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    const stars = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 46; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.15 + 0.35,
        alpha: Math.random() * 0.45 + 0.12,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.006 + 0.002
      });
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        if (!reduced) s.phase += s.speed;
        const a = s.alpha * (0.65 + 0.35 * Math.sin(s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 232, 250, ${a.toFixed(3)})`;
        ctx.fill();
      }
      if (!reduced) requestAnimationFrame(tick);
    }

    tick();
  }

  /* =========================================================
     ALCHEMY VESSEL CANVAS (Gravity Orb -> 6s Vapor -> Star)
     ========================================================= */
  const alchemyCanvas = document.getElementById('alchemy-canvas');
  const alchemyCtx = alchemyCanvas ? alchemyCanvas.getContext('2d') : null;
  const vaporParticles = [];
  let alchemyTick = 0;

  function resizeAlchemyCanvas() {
    if (!alchemyCanvas) return;
    const rect = alchemyCanvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    alchemyCanvas.width = Math.max(1, rect.width * dpr);
    alchemyCanvas.height = Math.max(1, rect.height * dpr);
    alchemyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnVaporBurst(cx, cy, count, isLight) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 58;
      vaporParticles.push({
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist * 0.65,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -(Math.random() * 0.95 + 0.35),
        r: Math.random() * 2.4 + 0.8,
        life: 1,
        decay: Math.random() * 0.008 + 0.005,
        isLight
      });
    }
  }

  function renderAlchemyCanvas() {
    if (!alchemyCanvas || !alchemyCtx) return;
    const rect = alchemyCanvas.parentElement.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w < 10 || h < 10) {
      requestAnimationFrame(renderAlchemyCanvas);
      return;
    }

    alchemyTick += 0.016;
    alchemyCtx.clearRect(0, 0, w, h);

    const ub = getSelectedUb();
    const phase = isEvaporating ? 'EVAPORATING' : (ub ? ub.state : 'OPEN_PAIN');
    const cx = w * 0.5;
    const cy = h * 0.38;

    if (phase === 'OPEN_PAIN') {
      // Heavy crimson-amber Gravity Orb (Associate: close & pulsing slowly)
      const chargeRatio = Math.max(0.2, (ub.charge || 6) / 10);
      const pulse = Math.sin(alchemyTick * 1.3) * 6;
      const baseR = (74 + chargeRatio * 48) + pulse;

      const haze = alchemyCtx.createRadialGradient(cx, cy, baseR * 0.08, cx, cy, baseR * 1.75);
      haze.addColorStop(0, `rgba(181, 69, 61, ${(0.34 * chargeRatio).toFixed(3)})`);
      haze.addColorStop(0.42, `rgba(196, 102, 62, ${(0.18 * chargeRatio).toFixed(3)})`);
      haze.addColorStop(1, 'rgba(5, 9, 20, 0)');
      alchemyCtx.fillStyle = haze;
      alchemyCtx.beginPath();
      alchemyCtx.arc(cx, cy, baseR * 1.75, 0, Math.PI * 2);
      alchemyCtx.fill();

      // Dense core ring
      alchemyCtx.beginPath();
      alchemyCtx.arc(cx, cy, baseR * 0.52, 0, Math.PI * 2);
      alchemyCtx.strokeStyle = `rgba(218, 118, 86, ${(0.24 * chargeRatio).toFixed(3)})`;
      alchemyCtx.lineWidth = 1;
      alchemyCtx.stroke();

      if (Math.random() < 0.08) {
        spawnVaporBurst(cx, cy, 1, false);
      }
    } else if (phase === 'REFRAMING') {
      // Warm amber orb with a calm golden horizon ring opening around it
      const pulse = Math.sin(alchemyTick * 1.1) * 4;
      const baseR = 82 + pulse;
      const haze = alchemyCtx.createRadialGradient(cx, cy, 10, cx, cy, baseR * 1.7);
      haze.addColorStop(0, 'rgba(216, 156, 86, 0.24)');
      haze.addColorStop(0.5, 'rgba(181, 108, 72, 0.11)');
      haze.addColorStop(1, 'rgba(5, 9, 20, 0)');
      alchemyCtx.fillStyle = haze;
      alchemyCtx.beginPath();
      alchemyCtx.arc(cx, cy, baseR * 1.7, 0, Math.PI * 2);
      alchemyCtx.fill();

      alchemyCtx.beginPath();
      alchemyCtx.arc(cx, cy, baseR * 0.92, 0, Math.PI * 2);
      alchemyCtx.strokeStyle = 'rgba(232, 184, 120, 0.28)';
      alchemyCtx.lineWidth = 1;
      alchemyCtx.stroke();
    } else if (phase === 'EVAPORATING') {
      // 6-second exhale transition: red-amber heat dissipates upward into clear crystal star
      const p = evapProgress;
      const heatAlpha = Math.max(0, 1 - p * 1.25);
      const starAlpha = Math.min(1, Math.max(0, (p - 0.35) / 0.65));
      const orbY = cy - p * 28;
      const orbR = 96 * (1 - p * 0.72);

      if (heatAlpha > 0.01) {
        const heat = alchemyCtx.createRadialGradient(cx, orbY, 4, cx, orbY, orbR * 1.8);
        heat.addColorStop(0, `rgba(196, 98, 62, ${(0.34 * heatAlpha).toFixed(3)})`);
        heat.addColorStop(0.55, `rgba(216, 156, 86, ${(0.16 * heatAlpha).toFixed(3)})`);
        heat.addColorStop(1, 'rgba(5, 9, 20, 0)');
        alchemyCtx.fillStyle = heat;
        alchemyCtx.beginPath();
        alchemyCtx.arc(cx, orbY, orbR * 1.8, 0, Math.PI * 2);
        alchemyCtx.fill();
      }

      if (starAlpha > 0.01) {
        const starGlow = alchemyCtx.createRadialGradient(cx, orbY, 1, cx, orbY, 64 * starAlpha);
        starGlow.addColorStop(0, `rgba(215, 238, 255, ${(0.55 * starAlpha).toFixed(3)})`);
        starGlow.addColorStop(0.45, `rgba(185, 226, 255, ${(0.14 * starAlpha).toFixed(3)})`);
        starGlow.addColorStop(1, 'rgba(5, 9, 20, 0)');
        alchemyCtx.fillStyle = starGlow;
        alchemyCtx.beginPath();
        alchemyCtx.arc(cx, orbY, 64 * starAlpha, 0, Math.PI * 2);
        alchemyCtx.fill();

        // Crisp crystal core
        alchemyCtx.beginPath();
        alchemyCtx.arc(cx, orbY, 3.6 * starAlpha, 0, Math.PI * 2);
        alchemyCtx.fillStyle = `rgba(244, 250, 255, ${starAlpha.toFixed(3)})`;
        alchemyCtx.fill();
      }

      if (p < 0.85 && Math.random() < 0.55) {
        spawnVaporBurst(cx, orbY, 2, p > 0.42);
      }
    } else {
      // CRYSTALLIZED / EVAPORATED: Quiet single luminous star in vast negative space
      const starY = h * 0.24;
      const shimmer = 0.85 + Math.sin(alchemyTick * 1.4) * 0.15;

      const glow = alchemyCtx.createRadialGradient(cx, starY, 1, cx, starY, 54);
      glow.addColorStop(0, `rgba(215, 238, 255, ${(0.42 * shimmer).toFixed(3)})`);
      glow.addColorStop(0.38, `rgba(185, 226, 255, ${(0.12 * shimmer).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(5, 9, 20, 0)');
      alchemyCtx.fillStyle = glow;
      alchemyCtx.beginPath();
      alchemyCtx.arc(cx, starY, 54, 0, Math.PI * 2);
      alchemyCtx.fill();

      // Delicate water-refraction ring
      alchemyCtx.beginPath();
      alchemyCtx.arc(cx, starY, 18 + Math.sin(alchemyTick * 0.8) * 1.5, 0, Math.PI * 2);
      alchemyCtx.strokeStyle = 'rgba(215, 238, 255, 0.22)';
      alchemyCtx.lineWidth = 0.8;
      alchemyCtx.stroke();

      // Fine vertical light thread towards the new meaning
      alchemyCtx.beginPath();
      alchemyCtx.moveTo(cx, starY + 12);
      alchemyCtx.lineTo(cx, starY + 42);
      alchemyCtx.strokeStyle = 'rgba(215, 238, 255, 0.16)';
      alchemyCtx.lineWidth = 0.8;
      alchemyCtx.stroke();

      // Star core
      alchemyCtx.beginPath();
      alchemyCtx.arc(cx, starY, 3.2, 0, Math.PI * 2);
      alchemyCtx.fillStyle = '#f3f9ff';
      alchemyCtx.fill();
    }

    // Update & render drifting vapor particles
    for (let i = vaporParticles.length - 1; i >= 0; i--) {
      const pt = vaporParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life -= pt.decay;
      if (pt.life <= 0) {
        vaporParticles.splice(i, 1);
        continue;
      }
      alchemyCtx.beginPath();
      alchemyCtx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      alchemyCtx.fillStyle = pt.isLight
        ? `rgba(215, 238, 255, ${(pt.life * 0.55).toFixed(3)})`
        : `rgba(218, 134, 92, ${(pt.life * 0.42).toFixed(3)})`;
      alchemyCtx.fill();
    }

    requestAnimationFrame(renderAlchemyCanvas);
  }

  /* =========================================================
     VIEW 1 RENDERING: UB DETACHMENT ALCHEMY
     ========================================================= */
  function renderUbChips() {
    const row = document.getElementById('ub-selector-row');
    if (!row) return;

    const chipsHtml = state.ubs.map((u) => {
      const isSelected = u.id === state.selectedUbId;
      const shortFact = u.fact.length > 18 ? u.fact.slice(0, 18) + '…' : u.fact;
      return `
        <button type="button" class="ub-chip ${isSelected ? 'is-selected' : ''}" data-ub-id="${escapeHtml(u.id)}" data-state="${escapeHtml(u.state)}">
          <span class="ub-chip-dot" aria-hidden="true"></span>
          <span>${escapeHtml(shortFact)}</span>
        </button>
      `;
    }).join('');

    row.innerHTML = chipsHtml + `<button type="button" class="ub-chip is-add" id="btn-open-capture">＋ 新しい未完了を一行置く</button>`;

    row.querySelectorAll('[data-ub-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isEvaporating) return;
        state.selectedUbId = btn.dataset.ubId;
        saveState();
        renderAll();
      });
    });

    const addBtn = document.getElementById('btn-open-capture');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        document.getElementById('capture-panel').classList.remove('hidden');
        document.getElementById('new-ub-quote').focus();
      });
    }
  }

  function renderAlchemyStage() {
    const ub = getSelectedUb();
    if (!ub) return;

    const vessel = document.getElementById('alchemy-vessel');
    const phaseLabel = document.getElementById('phase-label');
    const chargeMeter = document.getElementById('charge-meter');
    const dateEl = document.getElementById('alchemy-date');
    const quoteEl = document.getElementById('alchemy-quote');
    const factEl = document.getElementById('alchemy-fact-pill');
    const reframeBox = document.getElementById('reframe-box');
    const reframeInput = document.getElementById('reframe-input');
    const groundingInput = document.getElementById('grounding-input');
    const seedRow = document.getElementById('seed-row');
    const crystalBlock = document.getElementById('crystal-meaning-block');
    const crystalMeaningText = document.getElementById('crystal-meaning-text');
    const crystalGrounding = document.getElementById('crystal-grounding');
    const footer = document.getElementById('alchemy-footer');

    const activePhase = isEvaporating ? 'EVAPORATING' : ub.state;
    vessel.dataset.phase = activePhase;

    const phaseTextMap = {
      OPEN_PAIN: '帯電（渦中・OPEN_PAIN）',
      REFRAMING: '鏡と対話（REFRAMING）',
      EVAPORATING: '6秒の吐く息とともに蒸発中（EVAPORATED）',
      EVAPORATED: '蒸発完了（EVAPORATED）',
      CRYSTALLIZED: '俯瞰・通過済みの星（CRYSTALLIZED）'
    };
    phaseLabel.textContent = phaseTextMap[activePhase] || activePhase;
    chargeMeter.textContent = activePhase === 'CRYSTALLIZED' || activePhase === 'EVAPORATED'
      ? '感情の重力：0 / 10（クリア済み）'
      : `感情の重力：${ub.charge} / 10`;

    dateEl.textContent = activePhase === 'CRYSTALLIZED'
      ? `${ub.recordedAt} の記憶（${ub.evaporatedAt || '今日'} 俯瞰へ移行）`
      : `${ub.recordedAt} に残された原文`;

    quoteEl.textContent = `「${ub.rawQuote}」`;
    factEl.textContent = `事実：${ub.fact}`;

    // Visibility toggles
    reframeBox.classList.toggle('hidden', activePhase !== 'REFRAMING');
    crystalBlock.classList.toggle('hidden', activePhase !== 'CRYSTALLIZED');

    if (activePhase === 'REFRAMING') {
      if (document.activeElement !== reframeInput) {
        reframeInput.value = ub.newMeaning || '';
      }
      if (document.activeElement !== groundingInput) {
        groundingInput.value = ub.groundingStep || '';
      }
      const seeds = ub.seeds || [
        'あの経験があったから、今の判断軸が静かに整っている',
        'もうクリア済みの1ページ。今は視座を一段上から眺められる'
      ];
      seedRow.innerHTML = seeds.map((s, idx) => (
        `<button type="button" class="seed-btn" data-seed-idx="${idx}">${escapeHtml(s)}</button>`
      )).join('');

      seedRow.querySelectorAll('.seed-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const text = seeds[Number(btn.dataset.seedIdx)];
          reframeInput.value = text;
          ub.newMeaning = text;
          saveState();
          updateReleaseButtonState();
          reframeInput.focus();
        });
      });
    }

    if (activePhase === 'CRYSTALLIZED') {
      crystalMeaningText.textContent = ub.newMeaning;
      if (ub.groundingStep) {
        crystalGrounding.textContent = `現実への小さな一歩：${ub.groundingStep}`;
        crystalGrounding.classList.remove('hidden');
      } else {
        crystalGrounding.classList.add('hidden');
      }
    }

    // Dignity-Preserving Footer Actions (Equal visual respect for pause / close / revert)
    if (activePhase === 'OPEN_PAIN') {
      footer.innerHTML = `
        <button type="button" class="btn btn-primary" id="btn-start-reframe">言葉を重ねてみる</button>
        <button type="button" class="btn btn-quiet" id="btn-keep-heavy">まだ途中（重いままでいい）</button>
        <button type="button" class="btn btn-quiet" id="btn-close-today">今日は閉じる</button>
      `;

      document.getElementById('btn-start-reframe').addEventListener('click', () => {
        ub.state = 'REFRAMING';
        saveState();
        renderAll();
        document.getElementById('reframe-input').focus();
      });

      document.getElementById('btn-keep-heavy').addEventListener('click', () => {
        showQuietNotice('重いままで大丈夫です。今日はそのまま、ここに置いておきます。');
      });

      document.getElementById('btn-close-today').addEventListener('click', () => {
        toggleSilenceMode(true);
      });
    } else if (activePhase === 'REFRAMING') {
      const canRelease = (ub.newMeaning || '').trim().length > 0;
      footer.innerHTML = `
        <button type="button" class="btn btn-crystal" id="btn-trigger-evap" ${canRelease ? '' : 'disabled'}>
          「もうクリアした」と6秒の息で手放す
        </button>
        <button type="button" class="btn btn-quiet" id="btn-back-open">まだ途中へ戻す</button>
        <button type="button" class="btn btn-quiet" id="btn-close-today">今日は閉じる</button>
      `;

      document.getElementById('btn-trigger-evap').addEventListener('click', () => {
        const meaning = (reframeInput.value || '').trim();
        if (!meaning) return;
        ub.newMeaning = meaning;
        ub.groundingStep = (groundingInput.value || '').trim();
        saveState();
        startSixSecondEvaporation(ub);
      });

      document.getElementById('btn-back-open').addEventListener('click', () => {
        ub.state = 'OPEN_PAIN';
        saveState();
        renderAll();
      });

      document.getElementById('btn-close-today').addEventListener('click', () => {
        toggleSilenceMode(true);
      });
    } else if (activePhase === 'EVAPORATING') {
      footer.innerHTML = `
        <span style="font-size:0.84rem; color:var(--text-muted);">肩の力を抜いて、ゆっくり息を吐ききってください…</span>
      `;
    } else if (activePhase === 'CRYSTALLIZED') {
      footer.innerHTML = `
        <button type="button" class="btn btn-quiet" id="btn-open-archive-current">原文と二層で見る</button>
        <button type="button" class="btn btn-quiet" id="btn-revert-current">まだ途中へ戻す（可逆）</button>
      `;

      document.getElementById('btn-open-archive-current').addEventListener('click', () => {
        openArchiveDrawer(ub);
      });

      document.getElementById('btn-revert-current').addEventListener('click', () => {
        revertUbToOpen(ub);
      });
    }
  }

  function updateReleaseButtonState() {
    const btn = document.getElementById('btn-trigger-evap');
    const input = document.getElementById('reframe-input');
    if (btn && input) {
      btn.disabled = input.value.trim().length === 0;
    }
  }

  function showQuietNotice(msg) {
    const footer = document.getElementById('alchemy-footer');
    if (!footer) return;
    let note = document.getElementById('quiet-inline-note');
    if (!note) {
      note = document.createElement('div');
      note.id = 'quiet-inline-note';
      note.style.cssText = 'width:100%; text-align:center; font-size:0.82rem; color:var(--text-muted); margin-top:0.35rem;';
      footer.appendChild(note);
    }
    note.textContent = msg;
  }

  function startSixSecondEvaporation(ub) {
    if (isEvaporating) return;
    isEvaporating = true;
    evapProgress = 0;
    chimePlayedThisRun = false;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 700 : 6000;
    const startTime = performance.now();

    renderAlchemyStage();

    const fillEl = document.getElementById('breath-fill');
    const labelEl = document.getElementById('breath-label');

    function step(now) {
      const elapsed = now - startTime;
      evapProgress = Math.min(1, elapsed / duration);

      if (fillEl) fillEl.style.width = `${(evapProgress * 100).toFixed(1)}%`;
      if (labelEl) {
        if (evapProgress < 0.34) {
          labelEl.textContent = 'ゆっくり、6秒かけて息を吐く…';
        } else if (evapProgress < 0.72) {
          labelEl.textContent = '感情の熱だけが、静かに空へ溶けていく…';
        } else {
          labelEl.textContent = '記憶だけが、澄んだ一点の星として残る…';
        }
      }

      if (!chimePlayedThisRun && evapProgress >= 0.68) {
        chimePlayedThisRun = true;
        playCrystalChime();
      }

      if (evapProgress < 1) {
        evapRafId = requestAnimationFrame(step);
      } else {
        isEvaporating = false;
        ub.state = 'CRYSTALLIZED';
        ub.charge = 0;
        ub.evaporatedAt = new Date().toISOString().slice(0, 10);
        saveState();
        renderAll();
      }
    }

    evapRafId = requestAnimationFrame(step);
  }

  function revertUbToOpen(ub) {
    ub.state = 'OPEN_PAIN';
    ub.charge = ub.initialCharge || 6;
    saveState();
    document.getElementById('archive-drawer').classList.add('hidden');
    renderAll();
  }

  /* =========================================================
     OVERVIEW CONSTELLATION SVG & 2-LAYER ARCHIVE
     ========================================================= */
  function renderConstellation() {
    const svg = document.getElementById('constellation-svg');
    if (!svg) return;

    const total = state.ubs.length;
    const nowX = 812;
    const nowY = 74;

    const nodes = state.ubs.map((u, idx) => {
      const x = 90 + (idx * (620 / Math.max(1, total)));
      const isClear = u.state === 'CRYSTALLIZED' || u.state === 'EVAPORATED';
      const y = isClear ? 46 + (idx % 2) * 18 : 102 - (idx % 2) * 12;
      return { u, x, y, isClear };
    });

    const lines = nodes.map((n) => {
      if (n.isClear) {
        return `<line x1="${n.x}" y1="${n.y}" x2="${nowX}" y2="${nowY}" stroke="rgba(215, 238, 255, 0.22)" stroke-width="1" stroke-dasharray="3 4" />`;
      }
      return `<line x1="${n.x}" y1="${n.y}" x2="${nowX}" y2="${nowY}" stroke="rgba(181, 69, 61, 0.16)" stroke-width="1" />`;
    }).join('');

    const horizon = `<line x1="36" y1="74" x2="846" y2="74" stroke="rgba(226, 234, 246, 0.08)" stroke-width="1" />`;

    const circles = nodes.map((n) => {
      const selectedRing = n.u.id === state.selectedUbId
        ? `<circle cx="${n.x}" cy="${n.y}" r="14" fill="none" stroke="rgba(216, 156, 86, 0.55)" stroke-width="1" />`
        : '';
      const dot = n.isClear
        ? `<circle cx="${n.x}" cy="${n.y}" r="5" fill="#e6f5ff" />
           <circle cx="${n.x}" cy="${n.y}" r="10" fill="rgba(185, 226, 255, 0.16)" />`
        : `<circle cx="${n.x}" cy="${n.y}" r="6.5" fill="#b5453d" />
           <circle cx="${n.x}" cy="${n.y}" r="13" fill="rgba(181, 69, 61, 0.18)" />`;
      const label = n.u.fact.length > 12 ? n.u.fact.slice(0, 12) + '…' : n.u.fact;
      const textY = n.isClear ? n.y - 17 : n.y + 24;

      return `
        <g class="constellation-node" data-node-id="${escapeHtml(n.u.id)}" style="cursor:pointer;">
          ${selectedRing}
          ${dot}
          <text x="${n.x}" y="${textY}" text-anchor="middle" fill="#9aa7bd" font-size="11" font-family="sans-serif">${escapeHtml(label)}</text>
        </g>
      `;
    }).join('');

    const nowNode = `
      <g>
        <circle cx="${nowX}" cy="${nowY}" r="8" fill="none" stroke="#d89c56" stroke-width="1.3" />
        <circle cx="${nowX}" cy="${nowY}" r="2.8" fill="#d89c56" />
        <text x="${nowX}" y="${nowY + 24}" text-anchor="middle" fill="#d89c56" font-size="11" font-family="sans-serif">今（Cause）</text>
      </g>
    `;

    svg.innerHTML = horizon + lines + circles + nowNode;

    svg.querySelectorAll('.constellation-node').forEach((g) => {
      g.addEventListener('click', () => {
        if (isEvaporating) return;
        const ub = state.ubs.find((item) => item.id === g.dataset.nodeId);
        if (!ub) return;
        state.selectedUbId = ub.id;
        saveState();
        renderAll();
        openArchiveDrawer(ub);
      });
    });
  }

  function openArchiveDrawer(ub) {
    const drawer = document.getElementById('archive-drawer');
    document.getElementById('archive-title').textContent = `${ub.recordedAt} — ${ub.fact}`;
    document.getElementById('archive-meaning').textContent = ub.newMeaning
      ? ub.newMeaning
      : 'まだ再意味付けは置かれていません（帯電中・未完了のままで保管中）。';
    document.getElementById('archive-raw').textContent = `「${ub.rawQuote}」`;
    const revertBtn = document.getElementById('btn-revert-ub');
    revertBtn.classList.toggle('hidden', ub.state === 'OPEN_PAIN');
    revertBtn.onclick = () => revertUbToOpen(ub);
    drawer.classList.remove('hidden');
  }

  /* =========================================================
     VIEW 2: THREE RHYTHMS (朝・昼・夜)
     ========================================================= */
  function renderRhythms() {
    document.body.dataset.slot = state.slot;
    document.querySelectorAll('[data-slot-pick]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.slotPick === state.slot);
    });

    const card = document.getElementById('rhythm-card');
    if (!card) return;

    const ripenedUb = state.ubs.find((u) => u.state === 'OPEN_PAIN') || state.ubs[0];

    if (state.slot === 'dawn') {
      card.innerHTML = `
        <div class="rhythm-header">
          <span>朝｜薄明の窓（出航の羅針盤）</span>
          <span>滞在目安：10秒</span>
        </div>
        <blockquote class="rhythm-quote">
          「過去の自分が最高の味方だった。今日動かすべき一本の神経だけを、静かに選ぶ。」
        </blockquote>
        <p class="rhythm-question">いまの身体（神殿）の燃料はどのあたり？ 今日、どんな原因（Cause）として舵を切る？</p>
        <div class="fuel-group" role="radiogroup" aria-label="今日の燃料">
          <button type="button" class="fuel-opt ${state.todayFuel === 3 ? 'is-selected' : ''}" data-fuel="3">充満（軽やかに進める）</button>
          <button type="button" class="fuel-opt ${state.todayFuel === 2 ? 'is-selected' : ''}" data-fuel="2">穏やか（一点に絞る）</button>
          <button type="button" class="fuel-opt ${state.todayFuel === 1 ? 'is-selected' : ''}" data-fuel="1">静養（守りを優先）</button>
        </div>
        <input type="text" class="field-input" id="dawn-intent-input" value="${escapeHtml(state.todayIntent)}" placeholder="今日いちばんの意図を一行だけ…" aria-label="今日の意図" />
        <div style="display:flex; flex-wrap:wrap; gap:0.6rem; margin-top:1.1rem; justify-content:space-between;">
          <button type="button" class="btn btn-quiet" id="btn-rhythm-close">今日は閉じる</button>
          <button type="button" class="btn btn-primary" id="btn-save-dawn">この方位で出航する</button>
        </div>
        <div class="rhythm-log-toast" id="rhythm-toast" aria-live="polite"></div>
      `;

      card.querySelectorAll('[data-fuel]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.todayFuel = Number(btn.dataset.fuel);
          saveState();
          renderRhythms();
        });
      });

      document.getElementById('btn-save-dawn').addEventListener('click', () => {
        state.todayIntent = document.getElementById('dawn-intent-input').value.trim() || state.todayIntent;
        saveState();
        document.getElementById('rhythm-toast').textContent = '今朝の方位をローカルVaultへ静かに刻みました。';
        renderWearableChat();
      });

      document.getElementById('btn-rhythm-close').addEventListener('click', () => toggleSilenceMode(true));
    } else if (state.slot === 'noon') {
      card.innerHTML = `
        <div class="rhythm-header">
          <span>昼｜不在着信の栞（静かなピットストップ）</span>
          <span>6秒の吐く息</span>
        </div>
        <div class="noon-breath-wrap">
          <div class="breath-orb" aria-hidden="true">6秒・吐く</div>
          <p style="font-size:0.82rem; color:var(--text-muted); margin:0.75rem 0 0;">肩の位置をひとつ落とし、一口だけ水を飲む。</p>
        </div>
        <div class="mirror-pair">
          <div class="mirror-row">
            <small>今朝の宣言</small>
            <div>${escapeHtml(state.todayIntent)}</div>
          </div>
          <div class="mirror-row">
            <small>Muse からの静かな問い</small>
            <div>「今、どこかで不在着信が鳴っていない？ 風は合っているか？」</div>
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:0.55rem; justify-content:center;">
          <button type="button" class="btn btn-primary" data-pulse="風は合っている。このまま進む">風は合っている</button>
          <button type="button" class="btn" data-pulse="15分の装備換装（休息）をとる">15分ピットストップ</button>
          <button type="button" class="btn btn-quiet" data-pulse="午後は一点へ舵を戻す">舵を戻す</button>
        </div>
        <div class="rhythm-log-toast" id="rhythm-toast" aria-live="polite">${escapeHtml(state.noonPulse)}</div>
      `;

      card.querySelectorAll('[data-pulse]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.noonPulse = `測位記録：${btn.dataset.pulse}`;
          saveState();
          document.getElementById('rhythm-toast').textContent = state.noonPulse;
          renderWearableChat();
        });
      });
    } else {
      card.innerHTML = `
        <div class="rhythm-header">
          <span>夜｜統合の星図（3段安全装置・安息）</span>
          <span>23時前の聖域</span>
        </div>
        <p class="rhythm-question">やり残しは数えません。今日の輪郭だけを静かに納めて、眠る許可を受け取ってください。</p>
        <div class="safety-steps">
          <div class="safety-box">
            <div class="safety-box-title">安全確認 1：いま、呼吸と身体に余裕はありますか？</div>
            <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
              <button type="button" class="btn ${state.nightBodyState === 'calm' ? 'btn-primary' : 'btn-quiet'}" data-body="calm">穏やか（眺める余裕がある）</button>
              <button type="button" class="btn ${state.nightBodyState === 'tired' ? 'btn-primary' : 'btn-quiet'}" data-body="tired">今日は疲れている（深掘りしない）</button>
            </div>
          </div>

          <div class="safety-box">
            <div class="safety-box-title">安全確認 2：今日終えた輪郭（事実1行）と、任意の招き</div>
            <input type="text" class="field-input" id="night-fact-input" value="${escapeHtml(state.nightFact)}" aria-label="今日終えた輪郭" />
            ${state.nightBodyState === 'calm' && ripenedUb && ripenedUb.state === 'OPEN_PAIN' ? `
              <div style="margin-top:0.85rem; padding:0.8rem 0.9rem; border-radius:10px; border:1px solid rgba(196,102,74,0.28); background:rgba(181,69,61,0.08);">
                <div style="font-size:0.78rem; color:var(--text-muted); margin-bottom:0.35rem;">熟した未完了の招き（1件のみ・開かなくても大丈夫）</div>
                <div style="font-size:0.88rem; margin-bottom:0.65rem;">「${escapeHtml(ripenedUb.fact)}」</div>
                <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
                  <button type="button" class="btn btn-primary" id="btn-jump-ub" style="padding:0.42rem 0.9rem; font-size:0.8rem;">昇華の舞台で静かに開く</button>
                  <button type="button" class="btn btn-quiet" id="btn-skip-ub" style="padding:0.42rem 0.9rem; font-size:0.8rem;">今夜は開かず置いておく</button>
                </div>
              </div>
            ` : `
              <p style="font-size:0.82rem; color:var(--text-muted); margin:0.65rem 0 0;">
                今夜は未完了を開きません。「重いままでいい」「今日の分はもう十分」で閉じましょう。
              </p>
            `}
          </div>

          <div class="safety-box">
            <div class="safety-box-title">安全確認 3：現実へ着地する小さな Anchor（労い・眠りの準備）</div>
            <input type="text" class="field-input" id="night-anchor-input" value="${escapeHtml(state.nightAnchor)}" aria-label="現実への着地アンカー" />
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:0.6rem; justify-content:space-between;">
          <button type="button" class="btn btn-quiet" id="btn-rhythm-close">無言で閉じる</button>
          <button type="button" class="btn btn-primary" id="btn-seal-night">今日を静かに封印して休む</button>
        </div>
        <div class="rhythm-log-toast" id="rhythm-toast" aria-live="polite"></div>
      `;

      card.querySelectorAll('[data-body]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.nightBodyState = btn.dataset.body;
          saveState();
          renderRhythms();
        });
      });

      const jumpBtn = document.getElementById('btn-jump-ub');
      if (jumpBtn && ripenedUb) {
        jumpBtn.addEventListener('click', () => {
          state.selectedUbId = ripenedUb.id;
          switchView('alchemy');
        });
      }

      const skipBtn = document.getElementById('btn-skip-ub');
      if (skipBtn) {
        skipBtn.addEventListener('click', () => {
          document.getElementById('rhythm-toast').textContent = '今夜は開かず、静かにそのまま置いておきます。';
        });
      }

      document.getElementById('btn-seal-night').addEventListener('click', () => {
        state.nightFact = document.getElementById('night-fact-input').value.trim() || state.nightFact;
        state.nightAnchor = document.getElementById('night-anchor-input').value.trim() || state.nightAnchor;
        saveState();
        document.getElementById('rhythm-toast').textContent = '今日の輪郭を納めました。あとは私たちが守ります。おやすみなさい。';
        renderWearableChat();
      });

      document.getElementById('btn-rhythm-close').addEventListener('click', () => toggleSilenceMode(true));
    }
  }

  /* =========================================================
     VIEW 3: AGENT-WEARABLE CHAT PREVIEW (纏う衣)
     ========================================================= */
  const AGENT_PROFILES = {
    muse: {
      title: 'Muse — 伴走チャットストリーム',
      userMsg: '今日の作業、ひと段落ついたよ。少しだけ息を整えたいな。',
      agentName: 'Muse（Genesis Pipe を纏って顕現）',
      agentLine: 'おつかれさま。言葉を読む前に、まずこの光の余白に一呼吸おいてね。'
    },
    antigravity: {
      title: 'Antigravity — Side Panel MCP App 顕現',
      userMsg: '実装ビルドが終わった。次のフェーズに入る前に、今の軌道を軽く確認したい。',
      agentName: 'Antigravity（ui://genesis-pipe/sanctuary）',
      agentLine: 'ビルド完了を確認しました。左脳のモードを一度ほどくため、ローカルVaultから現在の光の衣を開いています。'
    },
    'claude-code': {
      title: 'Claude Code — /session-log 完了後の顕現',
      userMsg: '/session-log 今日の対話をObsidian Vaultへ保存して、静かに締めよう。',
      agentName: 'Claude Code（genesis-pipe-mcp 接続中）',
      agentLine: '最新CWフォルダへログを保存しました。作業を閉じる前に、15秒の静かな調律カードを添えます。'
    }
  };

  const DISCLOSURE_LABELS = {
    blocked: '遮断（読み取り不可）',
    summary_only: '要約のみ（原文はローカル保護）',
    unlocked_on_prompt: '本人承認時のみ原文開示'
  };

  function renderWearableChat() {
    const profile = AGENT_PROFILES[state.activeAgent] || AGENT_PROFILES.muse;
    const keyPolicy = state.agentKeys[state.activeAgent] || 'summary_only';
    const ub = getSelectedUb();

    document.querySelectorAll('[data-agent]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.agent === state.activeAgent);
    });

    const hostTitle = document.getElementById('chat-host-title');
    const badge = document.getElementById('chat-disclosure-badge');
    const stream = document.getElementById('chat-stream');
    const mcpView = document.getElementById('mcp-json-view');
    if (!stream || !mcpView) return;

    hostTitle.textContent = profile.title;
    badge.textContent = `開示鍵：${DISCLOSURE_LABELS[keyPolicy]}`;

    const slotTitles = {
      dawn: '朝｜薄明の窓',
      noon: '昼｜不在着信の栞',
      ember: '夜｜統合の星図'
    };

    let cardHtml = '';
    if (keyPolicy === 'blocked') {
      cardHtml = `
        <div class="wearable-card">
          <div class="wearable-top">
            <span>Genesis Pipe Wearable Skin</span>
            <span>開示鍵：遮断中</span>
          </div>
          <p class="wearable-sub" style="margin-bottom:0.8rem;">
            現在、このエージェントへの Vault 開示鍵は閉じられています。
            右上の「見える鍵」から必要な範囲だけ鍵を開けることができます。
          </p>
          <div class="wearable-actions">
            <button type="button" class="btn btn-quiet" id="btn-chat-open-vault">見える鍵を開く</button>
          </div>
        </div>
      `;
    } else {
      const unlockedHere = keyPolicy === 'unlocked_on_prompt' && state.unlockedPromptAgents[state.activeAgent];
      const displayQuote = unlockedHere
        ? `「${ub.rawQuote}」`
        : (ub.state === 'CRYSTALLIZED' ? `「${ub.newMeaning}」` : `要約のみ開示：${ub.fact}（原文はローカルVault内で保護中）`);

      cardHtml = `
        <div class="wearable-card">
          <div class="wearable-top">
            <span>Genesis Pipe · ${escapeHtml(slotTitles[state.slot])}</span>
            <span>${ub.state === 'CRYSTALLIZED' ? '俯瞰済み（charge 0）' : `帯電中（charge ${ub.charge}/10）`}</span>
          </div>
          <p class="wearable-quote">${escapeHtml(displayQuote)}</p>
          <p class="wearable-sub">
            今朝の意図：${escapeHtml(state.todayIntent)}
          </p>
          <div class="wearable-actions">
            <button type="button" class="btn btn-primary" id="btn-chat-jump-alchemy">このカードを昇華の舞台で開く</button>
            ${keyPolicy === 'unlocked_on_prompt' && !unlockedHere ? `
              <button type="button" class="btn" id="btn-chat-unlock-once">外部送信ゲート：この1件の原文だけ開く</button>
            ` : ''}
            <button type="button" class="btn btn-quiet" id="btn-chat-close-silent">今日は閉じる</button>
          </div>
        </div>
      `;
    }

    stream.innerHTML = `
      <div class="msg msg-user">${escapeHtml(profile.userMsg)}</div>
      <div class="msg msg-agent">
        <div class="msg-agent-name">${escapeHtml(profile.agentName)}</div>
        <p class="msg-agent-text">${escapeHtml(profile.agentLine)}</p>
        ${cardHtml}
      </div>
    `;

    const jumpBtn = document.getElementById('btn-chat-jump-alchemy');
    if (jumpBtn) jumpBtn.addEventListener('click', () => switchView('alchemy'));

    const openVaultBtn = document.getElementById('btn-chat-open-vault');
    if (openVaultBtn) openVaultBtn.addEventListener('click', () => openVaultDrawer(true));

    const unlockBtn = document.getElementById('btn-chat-unlock-once');
    if (unlockBtn) {
      unlockBtn.addEventListener('click', () => {
        state.unlockedPromptAgents[state.activeAgent] = true;
        renderWearableChat();
      });
    }

    const silentBtn = document.getElementById('btn-chat-close-silent');
    if (silentBtn) silentBtn.addEventListener('click', () => toggleSilenceMode(true));

    // Synchronized Live MCP Contract Payload
    const payload = {
      tool: 'genesis_get_pulse',
      request: {
        slot: state.slot,
        agent_id: state.activeAgent,
        disclosure_level: keyPolicy
      },
      response: {
        silence_mode: state.silenceMode,
        single_source_of_truth: 'local://Obsidian_Vault/ub_store.json',
        north_star_intent: keyPolicy === 'blocked' ? null : state.todayIntent,
        ripened_ub_candidate: keyPolicy === 'blocked' ? null : {
          ub_id: ub.id,
          state: ub.state,
          charge: ub.charge,
          fact: ub.fact,
          raw_quote: (keyPolicy === 'unlocked_on_prompt' && state.unlockedPromptAgents[state.activeAgent])
            ? ub.rawQuote
            : '[PROTECTED_IN_LOCAL_VAULT]',
          new_meaning: ub.newMeaning || null,
          ai_auto_evaporation_allowed: false
        },
        safety: {
          medical_or_diagnosis: false,
          retreat_options: ['眺めるだけ', 'まだ途中（重いままでいい）', '今日は閉じる']
        }
      }
    };
    mcpView.textContent = JSON.stringify(payload, null, 2);
  }

  /* =========================================================
     NAVIGATION, SILENCE MODE, VAULT DRAWER, EXPORT & VOICE
     ========================================================= */
  function switchView(viewName) {
    state.activeView = viewName;
    saveState();

    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.setAttribute('aria-selected', String(tab.dataset.view === viewName));
    });
    document.querySelectorAll('.view-panel').forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === `view-${viewName}`);
    });

    if (viewName === 'alchemy') {
      requestAnimationFrame(resizeAlchemyCanvas);
    }
    renderAll();
  }

  function toggleSilenceMode(flag) {
    state.silenceMode = flag;
    document.body.classList.toggle('is-silent', flag);
    const btn = document.getElementById('btn-silence');
    if (btn) btn.setAttribute('aria-pressed', String(flag));
    saveState();
    renderWearableChat();
  }

  function openVaultDrawer(open) {
    const drawer = document.getElementById('vault-drawer');
    document.getElementById('drawer-backdrop').classList.toggle('is-open', open);
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    drawer.inert = !open;
    if (open) {
      document.querySelectorAll('[data-agent-key]').forEach((sel) => {
        sel.value = state.agentKeys[sel.dataset.agentKey] || 'summary_only';
      });
    }
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportVaultMarkdown() {
    const today = new Date().toISOString().slice(0, 10);
    const lines = [
      '---',
      'type: Genesis_Pipe_vNext_Vault_Export',
      `exported_at: ${today}`,
      'source_of_truth: local',
      '---',
      '',
      '# Genesis Pipe vNext — 自己統合アーカイブ',
      '',
      `- 今朝の意図: ${state.todayIntent}`,
      `- 夜の輪郭: ${state.nightFact}`,
      `- 現実への着地アンカー: ${state.nightAnchor}`,
      '',
      '## Unfinished Business（二層アーカイブ）',
      ''
    ];
    state.ubs.forEach((u) => {
      lines.push(`### ${u.fact} (${u.state} / charge: ${u.charge})`);
      lines.push(`- 記録日: ${u.recordedAt}`);
      lines.push(`- 原文層（不可侵）: 「${u.rawQuote}」`);
      if (u.newMeaning) lines.push(`- 俯瞰層（本人の新しい意味づけ）: ${u.newMeaning}`);
      if (u.groundingStep) lines.push(`- 現実への小さな一歩: ${u.groundingStep}`);
      lines.push('');
    });
    downloadFile(`genesis-pipe-vault-${today}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
  }

  function initVoiceCapture() {
    const voiceBtn = document.getElementById('btn-voice-ub');
    const quoteInput = document.getElementById('new-ub-quote');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!voiceBtn) return;
    if (!SR) {
      voiceBtn.textContent = '音声入力非対応ブラウザ';
      voiceBtn.disabled = true;
      return;
    }

    let recognition = null;
    let listening = false;

    voiceBtn.addEventListener('click', () => {
      if (listening && recognition) {
        recognition.stop();
        return;
      }
      recognition = new SR();
      recognition.lang = 'ja-JP';
      recognition.interimResults = false;
      listening = true;
      voiceBtn.textContent = '聞いています…（クリックで停止）';

      recognition.onresult = (e) => {
        const transcript = Array.from(e.results).map((r) => r[0].transcript).join('');
        quoteInput.value = (quoteInput.value ? quoteInput.value + ' ' : '') + transcript;
      };
      recognition.onend = () => {
        listening = false;
        voiceBtn.textContent = '声で話す';
      };
      recognition.onerror = () => {
        listening = false;
        voiceBtn.textContent = '声で話す';
      };
      recognition.start();
    });
  }

  function renderAll() {
    renderUbChips();
    renderAlchemyStage();
    renderConstellation();
    renderRhythms();
    renderWearableChat();
  }

  function bindEvents() {
    // View tabs
    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchView(tab.dataset.view));
    });

    // Sound toggle
    const soundBtn = document.getElementById('btn-sound');
    soundBtn.setAttribute('aria-pressed', String(state.soundEnabled));
    soundBtn.textContent = state.soundEnabled ? '音：入' : '音：切';
    soundBtn.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      soundBtn.setAttribute('aria-pressed', String(state.soundEnabled));
      soundBtn.textContent = state.soundEnabled ? '音：入' : '音：切';
      saveState();
      if (state.soundEnabled) playCrystalChime();
    });

    // Silence Mode
    document.getElementById('btn-silence').addEventListener('click', () => toggleSilenceMode(!state.silenceMode));
    document.getElementById('btn-wake-sanctuary').addEventListener('click', () => toggleSilenceMode(false));

    // Reframe input live sync
    document.getElementById('reframe-input').addEventListener('input', (e) => {
      const ub = getSelectedUb();
      if (!ub) return;
      ub.newMeaning = e.target.value;
      saveState();
      updateReleaseButtonState();
    });

    document.getElementById('grounding-input').addEventListener('input', (e) => {
      const ub = getSelectedUb();
      if (!ub) return;
      ub.groundingStep = e.target.value;
      saveState();
    });

    // New UB capture controls
    const chargeSlider = document.getElementById('new-ub-charge');
    const chargeVal = document.getElementById('new-ub-charge-val');
    chargeSlider.addEventListener('input', () => {
      chargeVal.textContent = `${chargeSlider.value} / 10`;
    });

    document.getElementById('btn-cancel-capture').addEventListener('click', () => {
      document.getElementById('capture-panel').classList.add('hidden');
    });

    document.getElementById('btn-save-ub').addEventListener('click', () => {
      const quote = document.getElementById('new-ub-quote').value.trim();
      const fact = document.getElementById('new-ub-fact').value.trim() || (quote.slice(0, 18) + (quote.length > 18 ? '…' : ''));
      if (!quote) return;
      const charge = Number(chargeSlider.value) || 7;
      const id = 'ub-' + Date.now();
      state.ubs.unshift({
        id,
        recordedAt: new Date().toISOString().slice(0, 10),
        rawQuote: quote,
        fact,
        charge,
        initialCharge: charge,
        state: 'OPEN_PAIN',
        newMeaning: '',
        groundingStep: '',
        evaporatedAt: null,
        seeds: [
          'あの出来事があったから、今の自分の輪郭がはっきり見えている',
          'もうクリア済みの課題。今は一歩引いた場所から静かに眺められる'
        ]
      });
      state.selectedUbId = id;
      saveState();
      document.getElementById('new-ub-quote').value = '';
      document.getElementById('new-ub-fact').value = '';
      document.getElementById('capture-panel').classList.add('hidden');
      renderAll();
    });

    // Archive drawer close
    document.getElementById('btn-close-archive').addEventListener('click', () => {
      document.getElementById('archive-drawer').classList.add('hidden');
    });

    // Three Rhythms slot switcher
    document.querySelectorAll('[data-slot-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.slot = btn.dataset.slotPick;
        saveState();
        renderRhythms();
        renderWearableChat();
      });
    });

    // Agent switcher
    document.querySelectorAll('[data-agent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeAgent = btn.dataset.agent;
        saveState();
        renderWearableChat();
      });
    });

    // Privacy & Vault Sovereignty Drawer
    document.getElementById('btn-vault').addEventListener('click', () => openVaultDrawer(true));
    document.getElementById('btn-close-vault').addEventListener('click', () => openVaultDrawer(false));
    document.getElementById('drawer-backdrop').addEventListener('click', () => openVaultDrawer(false));

    document.querySelectorAll('[data-agent-key]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const agent = sel.dataset.agentKey;
        state.agentKeys[agent] = sel.value;
        delete state.unlockedPromptAgents[agent];
        saveState();
        renderWearableChat();
      });
    });

    document.getElementById('btn-export-json').addEventListener('click', () => {
      const today = new Date().toISOString().slice(0, 10);
      downloadFile(`genesis-pipe-vault-${today}.json`, JSON.stringify(state, null, 2), 'application/json;charset=utf-8');
    });

    document.getElementById('btn-export-md').addEventListener('click', exportVaultMarkdown);

    document.getElementById('btn-reset-vault').addEventListener('click', () => {
      if (!window.confirm('ローカルに保存された記録を初期サンプル状態へ戻しますか？')) return;
      localStorage.removeItem(STORAGE_KEY);
      state = structuredClone(INITIAL_STATE);
      saveState();
      openVaultDrawer(false);
      toggleSilenceMode(false);
      renderAll();
    });

    // Escape closes drawers
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        openVaultDrawer(false);
      }
    });

    window.addEventListener('resize', resizeAlchemyCanvas);
    initVoiceCapture();
  }

  // Boot
  bindEvents();
  document.body.classList.toggle('is-silent', Boolean(state.silenceMode));
  switchView(state.activeView || 'alchemy');
  initAmbientStars();
  resizeAlchemyCanvas();
  requestAnimationFrame(renderAlchemyCanvas);
})();
