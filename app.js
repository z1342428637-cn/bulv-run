import {
  DAILY_NUTRITION_ITEMS,
  DEFAULT_STRENGTH_EXERCISES,
  DORM_PANTRY_TIPS,
  FULL_MARATHON_ROADMAP,
  HR_ZONES,
  INITIAL_CHECKINS,
  addDays,
  formatDateCN,
  generatePlanSchedule,
  getTodayStr,
} from './data.js';
import { WorkoutTimer, formatMMSS } from './timer.js';
import { syncIntervalsData } from './icu.js';
import {
  CATEGORY_MAP,
  GEAR_CATEGORIES,
  PLATFORMS,
  PRESET_CITIES,
  SAMPLE_ORDER_PASTE,
  STARTER_GEAR_TEMPLATES,
  fetchWeatherForecast,
  parseBillCsvBuffer,
  parseOrderText,
  recommendOutfit,
  searchCities,
} from './wardrobe.js';

const STORAGE_KEY = 'bulv_run_state_v1';

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function defaultState() {
  return {
    startDate: '2026-11-18',
    rhrBaseline: 52,
    checkins: structuredClone(INITIAL_CHECKINS),
    customDays: {},
    strengthMode: 'standard', // 'standard' | 'light'
    strengthRestSec: 45,
    strengthLogs: {}, // { [dateStr]: { [exId]: boolean[] } }
    nutritionLogs: {}, // { [dateStr]: { [itemId]: boolean } }
    customExercises: [],
    icu: {
      athleteId: '',
      apiKey: '',
      lastSync: null,
      runs: [],
      wellness: [],
      calendarOverrides: {},
      calendarRange: null,
    },
    wardrobe: {
      city: { name: '南京·仙林', lat: 32.1045, lon: 118.9328 },
      timeSlot: 'tonight', // 'now' | 'tonight' | 'morning'
      weather: null,
      items: [],
    },
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      checkins: { ...base.checkins, ...(parsed.checkins || {}) },
      customDays: { ...(parsed.customDays || {}) },
      strengthLogs: { ...(parsed.strengthLogs || {}) },
      nutritionLogs: { ...(parsed.nutritionLogs || {}) },
      customExercises: Array.isArray(parsed.customExercises) ? parsed.customExercises : [],
      icu: { ...base.icu, ...(parsed.icu || {}) },
      wardrobe: {
        ...base.wardrobe,
        ...(parsed.wardrobe || {}),
        city: { ...base.wardrobe.city, ...(parsed.wardrobe?.city || {}) },
        items: Array.isArray(parsed.wardrobe?.items) ? parsed.wardrobe.items : [],
      },
    };
  } catch {
    return defaultState();
  }
}

let state = loadState();
let activeTab = 'today';
let selectedDate = getTodayStr();
let selectedPhase = 'all';
const initialTodayWeek = generatePlanSchedule(state.startDate).dayMap[selectedDate]?.week || 1;
let expandedWeeks = new Set([initialTodayWeek, Math.min(15, initialTodayWeek + 1)]);
let syncing = false;
let syncError = '';
let weatherLoading = false;
let weatherError = '';
let wardrobeCategoryFilter = 'all';
let pendingImportCandidates = [];
let pendingImportSource = '';
let citySearchResults = [];
let deferredInstallPrompt = null;
let installBannerDismissed = false;

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getSchedule() {
  const { weeks, dayMap } = generatePlanSchedule(state.startDate);
  const overrides = state.icu.calendarOverrides || {};
  const range = state.icu.calendarRange;

  // Identify weeks that already have at least one synced event on Intervals.icu
  const activeSyncedWeeks = new Set();
  for (const date of Object.keys(overrides)) {
    if (dayMap[date]?.week) activeSyncedWeeks.add(dayMap[date].week);
  }

  // 1. For active synced weeks within synced date range, treat Intervals.icu as authoritative for run days
  if (range && range.oldest && range.newest && activeSyncedWeeks.size > 0) {
    for (const wk of weeks) {
      if (!activeSyncedWeeks.has(wk.week)) continue;
      for (const d of wk.days) {
        if (d.date < range.oldest || d.date > range.newest) continue;
        if (!overrides[d.date] && d.type === 'run') {
          Object.assign(d, {
            type: 'rest',
            title: '休跑恢复日',
            distanceKm: 0,
            hrZone: '完全休息 / 恢复',
            paceRef: '云端日历无跑步安排',
            steps: ['当日在 Intervals.icu 云端日历无跑步课表，安排休息恢复'],
            note: '已与 Intervals.icu 云端日历保持一致。',
            syncedFromIcu: true,
          });
        }
      }
    }
  }

  // 2. Apply synced Intervals.icu cloud calendar workouts/notes
  for (const [date, icuDay] of Object.entries(overrides)) {
    if (dayMap[date]) {
      const effectiveDistanceKm =
        icuDay.type === 'run' && (!icuDay.distanceKm || icuDay.distanceKm <= 0) && dayMap[date].distanceKm > 0
          ? dayMap[date].distanceKm
          : icuDay.distanceKm;
      Object.assign(dayMap[date], {
        title: icuDay.title,
        type: icuDay.type,
        distanceKm: effectiveDistanceKm,
        hrZone: icuDay.hrZone,
        paceRef: icuDay.paceRef,
        steps: icuDay.steps?.length ? icuDay.steps : dayMap[date].steps,
        note: icuDay.note || dayMap[date].note,
        syncedFromIcu: true,
      });
    }
  }

  // 3. Apply manual local day overrides on top
  for (const [date, override] of Object.entries(state.customDays || {})) {
    if (dayMap[date]) {
      Object.assign(dayMap[date], override, { syncedFromIcu: false });
    }
  }

  // 4. Recompute each week's effective plannedKm after overrides
  for (const wk of weeks) {
    const sum = wk.days.reduce((acc, d) => acc + (d.type === 'run' ? Number(d.distanceKm || 0) : 0), 0);
    wk.plannedKm = Number(sum.toFixed(1));
  }
  return { weeks, dayMap };
}

function getAllExercises() {
  return [...DEFAULT_STRENGTH_EXERCISES, ...(state.customExercises || [])];
}

function getSetCount(ex) {
  return state.strengthMode === 'light' ? (ex.lightSets || Math.max(1, ex.sets - 1)) : ex.sets;
}

function getStrengthDayLog(dateStr) {
  if (!state.strengthLogs[dateStr]) state.strengthLogs[dateStr] = {};
  return state.strengthLogs[dateStr];
}

function getExerciseChecks(dateStr, ex) {
  const count = getSetCount(ex);
  const log = getStrengthDayLog(dateStr);
  const arr = Array.isArray(log[ex.id]) ? log[ex.id].slice(0, count) : [];
  while (arr.length < count) arr.push(false);
  return arr;
}

function getStrengthProgress(dateStr) {
  const exList = getAllExercises();
  let total = 0;
  let done = 0;
  for (const ex of exList) {
    const arr = getExerciseChecks(dateStr, ex);
    total += arr.length;
    done += arr.filter(Boolean).length;
  }
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

function getDayPlan(dateStr) {
  const { weeks, dayMap } = getSchedule();
  if (dayMap[dateStr]) {
    const weekObj = weeks.find((w) => w.week === dayMap[dateStr].week);
    return { day: dayMap[dateStr], weekObj, weeks };
  }
  const custom = state.customDays[dateStr];
  const icuExtra = (state.icu.calendarOverrides || {})[dateStr];
  if (custom || icuExtra) {
    const merged = { ...(icuExtra || {}), ...(custom || {}) };
    return {
      day: {
        date: dateStr,
        week: null,
        phase: custom ? '自定义日程' : 'Intervals.icu 云端课表',
        isDeload: false,
        steps: merged.steps || [],
        ...merged,
      },
      weekObj: null,
      weeks,
    };
  }
  return {
    day: {
      date: dateStr,
      week: null,
      phase: '计划外日期',
      isDeload: false,
      type: 'rest',
      title: '自由安排 / 恢复日',
      distanceKm: 0,
      hrZone: '自由选择',
      paceRef: '可点击下方自定义添加',
      steps: ['可自由记录一次跑步或防伤力量训练'],
      note: '当前日期不在 15 周半马备赛范围内，你可以自由打卡或切回计划内日期。',
    },
    weekObj: null,
    weeks,
  };
}

function getWellnessForDate(dateStr) {
  const checkin = state.checkins[dateStr] || {};
  const icuW = (state.icu.wellness || []).find((w) => w.date === dateStr) || {};
  return {
    restingHr: checkin.restingHr ?? icuW.restingHr ?? null,
    sleepHours: checkin.sleepHours ?? icuW.sleepHours ?? null,
    sleepScore: icuW.sleepScore ?? null,
    vo2max: icuW.vo2max ?? null,
    steps: icuW.steps ?? null,
    pain: checkin.pain ?? 0,
  };
}

function evaluateSafetyLight(dateStr) {
  const w = getWellnessForDate(dateStr);
  const base = Number(state.rhrBaseline || 52);
  const reasons = [];
  let level = 'green';

  if (w.pain != null && w.pain >= 3) {
    level = 'red';
    reasons.push(`痛感 ${w.pain}/10（≥3 分）：立刻停跑，改为休息观察直到日常走路与单腿跳无痛。`);
  }
  if (w.sleepHours != null && w.sleepHours > 0 && w.sleepHours < 6) {
    if (level !== 'red') level = 'yellow';
    reasons.push(`昨晚睡眠 ${w.sleepHours}h（<6 小时）：禁止间歇/长跑，建议降级为 3km 极慢跑或休息。`);
  }
  if (w.restingHr != null && w.restingHr >= base + 6) {
    if (level !== 'red') level = 'yellow';
    reasons.push(`晨起静息心率 ${w.restingHr} bpm（高于基线 ${base} 达 +${w.restingHr - base}）：存在累积疲劳，建议减量或休跑。`);
  } else if (w.restingHr != null && w.restingHr >= base + 4) {
    if (level !== 'red') level = 'yellow';
    reasons.push(`静息心率 ${w.restingHr} bpm 略高于基线（${base}）：今天严格压低心率、绝不加量。`);
  }

  if (level === 'green') {
    return {
      level: 'green',
      title: '🟢 绿灯 · 状态良好，可按计划执行',
      text:
        w.restingHr || w.sleepHours
          ? `静息心率 ${w.restingHr ?? '--'} bpm · 睡眠 ${w.sleepHours ?? '--'}h · 痛感 ${w.pain ?? 0}/10，按心率区间轻松推进。`
          : '填写晨起静息心率、睡眠与痛感（或同步 Intervals.icu）即可获得自动保护建议。',
    };
  }
  if (level === 'yellow') {
    return {
      level: 'yellow',
      title: '🟡 黄灯 · 建议降级保护',
      text: reasons.join(' '),
    };
  }
  return {
    level: 'red',
    title: '🔴 红灯 · 触发零伤病熔断，今日休跑',
    text: reasons.join(' '),
  };
}

// Toast
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

// Timer instance
const timer = new WorkoutTimer(
  (tState) => updateTimerUI(tState),
  (completed) => {
    if (completed.mode === 'work' && completed.meta?.exerciseId) {
      const ex = getAllExercises().find((e) => e.id === completed.meta.exerciseId);
      if (ex) {
        const checks = getExerciseChecks(selectedDate, ex);
        const nextIdx = checks.findIndex((v) => !v);
        if (nextIdx !== -1) {
          checks[nextIdx] = true;
          getStrengthDayLog(selectedDate)[ex.id] = checks;
          checkAllStrengthDone(selectedDate);
          saveState();
          render();
        }
        showToast(`${ex.name} 计时完成！自动开始组间休息 ${ex.restSeconds}s`);
        timer.start(ex.restSeconds || state.strengthRestSec, {
          mode: 'rest',
          label: `${ex.name} · 组间休息`,
        });
        return;
      }
    }
    showToast('⏱ 倒计时结束，准备下一组！');
  }
);

function checkAllStrengthDone(dateStr) {
  const prog = getStrengthProgress(dateStr);
  if (prog.total > 0 && prog.done === prog.total) {
    const existing = state.checkins[dateStr] || {};
    state.checkins[dateStr] = {
      ...existing,
      completed: true,
      strengthCompleted: true,
      updatedAt: new Date().toISOString(),
    };
    showToast('🎉 今日全部防伤力量已完成并自动打卡！');
  }
}

// Update only timer DOM nodes cleanly without clobbering active scroll/clicks
function updateTimerUI(tState) {
  const floatBar = document.getElementById('floating-timer');
  const floatTime = document.getElementById('floating-timer-time');
  const floatLabel = document.getElementById('floating-timer-label');
  const floatToggle = document.getElementById('floating-timer-toggle');

  if (floatBar) {
    const showFloat = activeTab !== 'strength' && (tState.running || (tState.remainingSeconds > 0 && tState.remainingSeconds < tState.totalSeconds));
    floatBar.classList.toggle('hidden', !showFloat);
    if (showFloat) {
      floatTime.textContent = formatMMSS(tState.remainingSeconds);
      floatLabel.textContent = tState.label;
      floatToggle.textContent = tState.running ? '⏸' : '▶';
    }
  }

  // Strength tab ring
  const digits = document.getElementById('timer-digits');
  const ring = document.getElementById('timer-ring-fg');
  const badge = document.getElementById('timer-mode-badge');
  const label = document.getElementById('timer-label-text');
  const btnPrimary = document.getElementById('timer-btn-primary');
  const btnMute = document.getElementById('timer-btn-mute');
  if (!digits || !ring) return;

  const r = 42;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - tState.progress);
  ring.style.strokeDasharray = `${circ}`;
  ring.style.strokeDashoffset = `${offset}`;
  ring.classList.toggle('work', tState.mode === 'work');

  digits.textContent = formatMMSS(tState.remainingSeconds);
  badge.textContent = tState.running
    ? tState.mode === 'work'
      ? '动作计时中'
      : '组间休息中'
    : tState.remainingSeconds === 0
      ? '计时完成'
      : '准备就绪';
  badge.classList.toggle('work', tState.mode === 'work');
  label.textContent = tState.label;
  btnPrimary.textContent = tState.running ? '暂停' : tState.remainingSeconds === 0 ? '重新开始' : '开始';
  btnPrimary.classList.toggle('work', tState.mode === 'work');
  btnMute.textContent = tState.muted ? '🔇' : '🔊';
}

// Compute week completed stats
function getWeekStats(weekObj) {
  let actualKm = 0;
  let plannedRuns = 0;
  let doneRuns = 0;
  for (const d of weekObj.days) {
    if (d.type === 'run') plannedRuns += 1;
    const c = state.checkins[d.date];
    if (c && c.completed) {
      if (d.type === 'run') doneRuns += 1;
      if (Number(c.actualKm) > 0) actualKm += Number(c.actualKm);
      else if (d.type === 'run') actualKm += Number(d.distanceKm || 0);
    }
  }
  return {
    actualKm: Number(actualKm.toFixed(1)),
    plannedKm: weekObj.plannedKm,
    doneRuns,
    plannedRuns,
    pct: weekObj.plannedKm ? Math.min(100, Math.round((actualKm / weekObj.plannedKm) * 100)) : 0,
  };
}

function getPwaInstallEnv() {
  const ua = navigator.userAgent || '';
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isInApp = /MicroMessenger|QQ\/|BytedanceWebview|aweme|Weibo/i.test(ua);
  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isHuawei = /HarmonyOS|HuaweiBrowser|HMSCore|HUAWEI/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isInsecureLan =
    location.protocol === 'http:' && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  return {
    isStandalone,
    isInApp,
    isIOS,
    isHuawei,
    isAndroid,
    isInsecureLan,
    canPrompt: Boolean(deferredInstallPrompt),
  };
}

function renderInstallBanner() {
  const env = getPwaInstallEnv();
  if (env.isStandalone || installBannerDismissed) return '';
  if (env.isInApp) {
    return `
      <div class="install-banner warn">
        <div class="install-banner-main">
          <div class="install-banner-title">⚠️ 当前在微信 / App 内置浏览器</div>
          <div class="install-banner-sub">内置浏览器无法直接安装到手机桌面，请切到系统浏览器。</div>
        </div>
        <div class="install-banner-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-action="install-pwa">跳出方法</button>
          <button type="button" class="install-dismiss-btn" data-action="dismiss-install-banner" aria-label="关闭提示">✕</button>
        </div>
      </div>
    `;
  }
  if (env.isInsecureLan) {
    return `
      <div class="install-banner warn">
        <div class="install-banner-main">
          <div class="install-banner-title">⚠️ 局域网 HTTP 暂不可安装</div>
          <div class="install-banner-sub">手机安装桌面 App 需使用 HTTPS 链接，当前仅支持网页浏览。</div>
        </div>
        <div class="install-banner-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-action="install-pwa">查看方法</button>
          <button type="button" class="install-dismiss-btn" data-action="dismiss-install-banner" aria-label="关闭提示">✕</button>
        </div>
      </div>
    `;
  }
  return `
    <div class="install-banner">
      <div class="install-banner-main">
        <div class="install-banner-title">📲 安装「步履跑步」到手机桌面</div>
        <div class="install-banner-sub">${env.canPrompt ? '支持一键安装，桌面独立图标、全屏离线可用' : '添加到主屏幕后像原生 App 一样全屏运行'}</div>
      </div>
      <div class="install-banner-actions">
        <button type="button" class="btn btn-primary btn-sm" data-action="install-pwa">${env.canPrompt ? '一键安装' : '安装步骤'}</button>
        <button type="button" class="install-dismiss-btn" data-action="dismiss-install-banner" aria-label="关闭提示">✕</button>
      </div>
    </div>
  `;
}

function renderTopbar() {
  const sub = document.getElementById('topbar-subtitle');
  const right = document.getElementById('topbar-right');
  const today = getTodayStr();
  const { day: todayPlan } = getDayPlan(today);
  sub.textContent = todayPlan.week ? `当前第 ${todayPlan.week} 周 · ${todayPlan.phase}` : '半马→全马科学训练 · 华为手表闭环';

  right.innerHTML = `<button type="button" class="topbar-sync-btn" data-action="topbar-sync" ${syncing ? 'disabled' : ''}>${syncing ? '同步中...' : state.icu.apiKey ? '🔄 同步云端' : '☁️ 开启云端同步'}</button>`;
}

// ======================== TAB 1: TODAY ========================
function renderToday() {
  const todayStr = getTodayStr();
  const info = formatDateCN(selectedDate);
  const { day, weekObj } = getDayPlan(selectedDate);
  const checkin = state.checkins[selectedDate] || {};
  const well = getWellnessForDate(selectedDate);
  const light = evaluateSafetyLight(selectedDate);
  const strengthProg = getStrengthProgress(selectedDate);

  const typeBadge =
    day.type === 'run'
      ? '<span class="badge badge-run">🏃 跑步训练</span>'
      : day.type === 'strength'
        ? '<span class="badge badge-strength">💪 防伤力量</span>'
        : '<span class="badge badge-rest">🌿 休跑恢复</span>';

  const statusBadge = checkin.completed
    ? '<span class="badge badge-done">✓ 已打卡</span>'
    : day.isDeload
      ? '<span class="badge badge-deload">减量恢复周</span>'
      : '<span class="badge badge-rest">待打卡</span>';

  const loggedHtml = checkin.completed
    ? `
      <div class="logged-banner">
        <div class="logged-banner-top">
          <span>✓ 今日训练已完成 ${checkin.source === 'icu' ? '（华为手表同步）' : ''}</span>
          <button type="button" class="btn-today-jump" data-action="open-checkin">编辑</button>
        </div>
        <div class="logged-grid tabular">
          ${checkin.actualKm ? `<span>实际距离 <strong>${checkin.actualKm} km</strong></span>` : ''}
          ${checkin.durationMin ? `<span>用时 <strong>${checkin.durationMin} 分钟</strong></span>` : ''}
          ${checkin.avgHr ? `<span>均心率 <strong>${checkin.avgHr} bpm</strong></span>` : ''}
          ${checkin.paceText ? `<span>配速 <strong>${esc(checkin.paceText)}</strong></span>` : ''}
          ${checkin.strengthCompleted ? `<span>力量 <strong>${strengthProg.done}/${strengthProg.total} 组</strong></span>` : ''}
          ${checkin.rpe ? `<span>体感 RPE <strong>${checkin.rpe}/5</strong></span>` : ''}
        </div>
        ${checkin.notes ? `<div style="margin-top:6px;font-size:12px;color:#065F46;">${esc(checkin.notes)}</div>` : ''}
      </div>
    `
    : '';

  const primaryActions =
    day.type === 'strength'
      ? `
        <div class="btn-row">
          <button type="button" class="btn btn-coral btn-full" data-action="go-strength">⏱ 打开防伤力量计时器（${strengthProg.done}/${strengthProg.total}组）</button>
          <button type="button" class="btn btn-secondary" data-action="open-checkin">${checkin.completed ? '改记录' : '快捷打卡'}</button>
        </div>
      `
      : day.type === 'run'
        ? `
          <div class="btn-row">
            <button type="button" class="btn btn-primary btn-full" data-action="open-checkin">${checkin.completed ? '修改本次跑步记录' : '✓ 记录本次跑步打卡'}</button>
            <button type="button" class="btn btn-secondary" data-action="go-strength">💪 力量计时</button>
          </div>
        `
        : `
          <div class="btn-row">
            <button type="button" class="btn btn-primary btn-full" data-action="open-checkin">${checkin.completed ? '更新今日恢复打卡' : '✓ 今日恢复打卡'}</button>
            <button type="button" class="btn btn-secondary" data-action="go-strength">💪 轻量力量</button>
          </div>
        `;

  let weekCardHtml = '';
  if (weekObj) {
    const ws = getWeekStats(weekObj);
    const colsClass = weekObj.days.length === 5 ? 'cols-5' : '';
    const pills = weekObj.days
      .map((d) => {
        const fi = formatDateCN(d.date);
        const c = state.checkins[d.date];
        const dotClass = c && c.completed ? 'done' : d.type === 'run' ? 'run' : d.type === 'strength' ? 'strength' : '';
        return `
          <button type="button" class="day-pill ${d.date === selectedDate ? 'selected' : ''}" data-select-date="${d.date}">
            <span class="day-pill-dow">${fi.weekday.replace('周', '')}</span>
            <span class="day-pill-num tabular">${fi.short.split('/')[1]}</span>
            <span class="day-pill-dot ${dotClass}"></span>
          </button>
        `;
      })
      .join('');

    weekCardHtml = `
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">第 ${weekObj.week} 周进度 · ${esc(weekObj.phase)}</h2>
          <span class="section-label tabular">${ws.actualKm} / ${ws.plannedKm} km</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${ws.pct}%"></div></div>
        <div class="week-strip ${colsClass}">${pills}</div>
      </section>
    `;
  }

  return `
    ${renderInstallBanner()}
    <div class="date-nav">
      <button type="button" class="btn-nav" data-shift-day="-1" aria-label="前一天">‹</button>
      <div class="date-nav-center">
        <div class="date-nav-main tabular">${info.md} · ${info.weekday}</div>
        <div class="date-nav-sub">
          ${day.week ? `第 ${day.week} 周 · ${esc(day.phase)}` : esc(day.phase)}
          ${selectedDate !== todayStr ? ' <button type="button" class="btn-today-jump" data-select-date="' + todayStr + '">回今天</button>' : ' · 今天'}
        </div>
      </div>
      <button type="button" class="btn-nav" data-shift-day="1" aria-label="后一天">›</button>
    </div>

    <section class="card card-hero">
      <div class="card-header">
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          ${typeBadge}
          ${day.syncedFromIcu ? '<span class="badge badge-deload">☁️ 云端课表</span>' : ''}
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          ${statusBadge}
          <button type="button" class="btn-outline btn-sm" data-action="edit-day-plan">调整课表</button>
        </div>
      </div>
      <h2 class="hero-title">${esc(day.title)}</h2>
      <div class="metric-strip tabular">
        <div class="metric-box">
          <div class="metric-label">${day.type === 'run' ? '目标距离' : '今日类型'}</div>
          <div class="metric-val ${day.type === 'run' ? 'accent' : day.type === 'strength' ? 'coral' : ''}">${day.type === 'run' ? day.distanceKm + ' km' : day.type === 'strength' ? '防伤力量' : '恢复休息'}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">目标强度</div>
          <div class="metric-val" style="font-size:13px;">${esc(day.hrZone || '--')}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">参考节奏</div>
          <div class="metric-val" style="font-size:13px;">${esc(day.paceRef || '--')}</div>
        </div>
      </div>

      ${loggedHtml}

      ${
        day.steps && day.steps.length
          ? `<ul class="step-list">${day.steps.map((s) => `<li><span class="step-bullet"></span><span>${esc(s)}</span></li>`).join('')}</ul>`
          : ''
      }
      ${day.note ? `<div class="note-box">${esc(day.note)}</div>` : ''}
      ${primaryActions}
    </section>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">今日身体状态 · 防伤红绿灯</h2>
        <span class="section-label">静息基线 ${state.rhrBaseline} bpm</span>
      </div>
      <div class="quick-inputs">
        <div class="field">
          <label for="quick-rhr">静息心率 (bpm)</label>
          <input id="quick-rhr" class="input tabular" type="number" inputmode="numeric" placeholder="如 52" value="${well.restingHr ?? ''}" />
        </div>
        <div class="field">
          <label for="quick-sleep">昨晚睡眠 (小时)</label>
          <input id="quick-sleep" class="input tabular" type="number" step="0.5" inputmode="decimal" placeholder="如 8.0" value="${well.sleepHours ?? ''}" />
        </div>
        <div class="field">
          <label for="quick-pain">膝/小腿痛感 (0-10)</label>
          <input id="quick-pain" class="input tabular" type="number" min="0" max="10" inputmode="numeric" value="${well.pain ?? 0}" />
        </div>
      </div>
      <div class="light-card light-${light.level}">
        <div class="light-title">${esc(light.title)}</div>
        <div>${esc(light.text)}</div>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">天气与今日跑步穿搭</h2>
        <button type="button" class="btn-tiny" data-action="goto-wardrobe">穿搭衣柜 ›</button>
      </div>
      ${renderTodayOutfitPreview(day)}
    </section>

    ${renderTodayNutritionCard(selectedDate, day)}

    ${weekCardHtml}

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">心率区间速查（实测最大 210 · 阈值 188）</h2>
        <span class="section-label">与 Intervals.icu 同步</span>
      </div>
      <div>
        ${HR_ZONES.map(
          (z) => `
          <div class="zone-row">
            <span class="zone-dot" style="background:${z.color}"></span>
            <strong style="width:28px;">${z.zone}</strong>
            <span style="flex:1;">${z.name} <span style="color:var(--ink-muted);font-size:12px;">· ${z.desc}</span></span>
            <strong class="tabular" style="font-size:12px;">${z.range}</strong>
          </div>
        `
        ).join('')}
      </div>
      <div class="section-label" style="margin-top:10px;padding-top:8px;border-top:1px dashed var(--border);">🚴 鱼雷6公路车区间（最大 202 · 阈值 180）：Z1 ≤141｜<strong>Z2 主力 142~156</strong>｜Z3 157~171｜Z4 172~184 bpm</div>
    </section>
  `;
}

function renderTodayNutritionCard(dateStr, day) {
  const log = state.nutritionLogs[dateStr] || {};
  const isHighLoad = day.type === 'run' && Number(day.distanceKm || 0) >= 10;
  const kcalTarget = isHighLoad ? '2,500~2,800 kcal · 碳水加码' : '2,200~2,400 kcal · 三餐足量';
  const doneCount = DAILY_NUTRITION_ITEMS.filter((it) => Boolean(log[it.id])).length;
  const totalCount = DAILY_NUTRITION_ITEMS.length;
  const pct = Math.round((doneCount / totalCount) * 100);

  return `
    <section class="card">
      <div class="card-header">
        <h2 class="card-title">🍚 今日跑者饮食清单（58kg）</h2>
        <span class="badge ${doneCount === totalCount ? 'badge-done' : 'badge-run'} tabular">${doneCount}/${totalCount} 项</span>
      </div>
      <div class="section-label" style="margin-bottom:8px;">目标热量：<strong>${kcalTarget}</strong> · 蛋白 95~115g</div>
      <div class="progress-track" style="margin-bottom:10px;"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="nutrition-list">
        ${DAILY_NUTRITION_ITEMS.map((it) => {
          const checked = Boolean(log[it.id]);
          return `
            <button type="button" class="nutrition-row ${checked ? 'done' : ''}" data-toggle-nutrition="${it.id}">
              <span class="nutrition-box" aria-hidden="true">${checked ? '✓' : ''}</span>
              <span class="nutrition-text">
                <strong class="nutrition-title">${esc(it.title)}</strong>
                <span class="nutrition-detail">${esc(it.detail)}</span>
              </span>
            </button>
          `;
        }).join('')}
      </div>
      <details class="nutrition-tips">
        <summary>🛒 宿舍常备 4 样弹药 & 食堂避坑速查</summary>
        <ul>
          ${DORM_PANTRY_TIPS.map((t) => `<li>${esc(t)}</li>`).join('')}
        </ul>
      </details>
    </section>
  `;
}

// ======================== TAB 1B: WARDROBE & WEATHER ========================
function getActiveWeatherSlot() {
  const slots = state.wardrobe.weather?.slots;
  if (!slots) return null;
  return slots[state.wardrobe.timeSlot] || slots.tonight || slots.now;
}

function renderTodayOutfitPreview(day) {
  const slot = getActiveWeatherSlot();
  const outfit = recommendOutfit({
    weatherSlot: slot,
    dayPlan: day,
    wardrobeItems: state.wardrobe.items,
  });
  const cityLabel = state.wardrobe.city?.name || '南京·仙林';
  const weatherLine = slot
    ? `${slot.emoji} ${cityLabel} · ${slot.label} ${slot.temp}°C（体感 ${slot.apparentTemp}°C · 风 ${slot.windSpeed} km/h）`
    : `🌤️ ${cityLabel} · ${weatherLoading ? '正在获取实时天气...' : '点击进入穿搭衣柜更新天气'}`;

  return `
    <div class="today-outfit-preview" data-action="goto-wardrobe" style="cursor:pointer;">
      <div style="min-width:0;flex:1;">
        <div style="font-size:12px;font-weight:700;color:var(--ink);">${esc(weatherLine)}</div>
        <div style="font-size:12px;color:var(--accent-dark);font-weight:700;margin-top:3px;">👕 ${esc(outfit.headline)}</div>
        <div style="font-size:11.5px;color:var(--ink-secondary);margin-top:2px;">${esc(outfit.summaryLine)}</div>
      </div>
      <span style="font-size:12px;font-weight:700;color:var(--accent-dark);flex-shrink:0;">查看 ›</span>
    </div>
  `;
}

function renderWardrobe() {
  const { day } = getDayPlan(selectedDate);
  const slot = getActiveWeatherSlot();
  const slotMode = state.wardrobe.timeSlot || 'tonight';
  const cityLabel = state.wardrobe.city?.name || '南京·仙林';
  const items = state.wardrobe.items || [];
  const outfit = recommendOutfit({
    weatherSlot: slot,
    dayPlan: day,
    wardrobeItems: items,
  });

  const filteredItems =
    wardrobeCategoryFilter === 'all'
      ? items
      : items.filter((it) => it.category === wardrobeCategoryFilter);

  const weatherTimeText = state.wardrobe.weather?.fetchedAt
    ? `更新于 ${new Date(state.wardrobe.weather.fetchedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    : '点击刷新获取实况';

  return `
    <section class="weather-hero">
      <div class="weather-top">
        <button type="button" class="city-btn" data-action="open-city-picker">
          <span>📍 ${esc(cityLabel)}</span>
          <span style="font-size:10px;opacity:0.8;">▾</span>
        </button>
        <div class="weather-actions">
          <button type="button" class="weather-mini-btn" data-action="geolocate-weather">🎯 定位</button>
          <button type="button" class="weather-mini-btn" data-action="refresh-weather">${weatherLoading ? '刷新中...' : '🔄 刷新'}</button>
        </div>
      </div>

      ${
        slot
          ? `
        <div class="weather-main">
          <div class="weather-temp-wrap">
            <span class="weather-emoji">${slot.emoji}</span>
            <div>
              <div class="weather-temp tabular">${slot.temp}°<span style="font-size:15px;font-weight:600;">C</span></div>
              <div class="weather-desc">${esc(slot.weatherLabel)} · 体感 ${slot.apparentTemp}°C</div>
            </div>
          </div>
          <div class="weather-stats tabular">
            <div>💨 风速 ${slot.windSpeed} km/h</div>
            <div>💧 湿度 ${slot.humidity}% · 降水 ${slot.precipProb}%</div>
            <div style="opacity:0.8;font-size:11px;">${esc(weatherTimeText)}</div>
          </div>
        </div>
      `
          : `
        <div style="padding:10px 0 12px;font-size:13px;opacity:0.92;">
          ${weatherLoading ? '正在获取当地气温、体感、风速与降水预报...' : weatherError ? '⚠️ ' + esc(weatherError) : '暂无天气缓存，点击右上角刷新获取预报（当前按 14°C 兜底推荐）。'}
        </div>
      `
      }

      <div class="slot-pills">
        <button type="button" class="slot-pill ${slotMode === 'now' ? 'active' : ''}" data-weather-slot="now">现在就跑</button>
        <button type="button" class="slot-pill ${slotMode === 'tonight' ? 'active' : ''}" data-weather-slot="tonight">今晚夜跑</button>
        <button type="button" class="slot-pill ${slotMode === 'morning' ? 'active' : ''}" data-weather-slot="morning">明早晨跑</button>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">今日定制跑步穿搭</h2>
          <p class="card-sub">联动 ${esc(day.title)} · ${esc(outfit.headline)}</p>
        </div>
        <span class="badge ${outfit.missingCount === 0 && items.length > 0 ? 'badge-run' : 'badge-strength'}">
          ${items.length === 0 ? '待导衣柜' : outfit.missingCount === 0 ? '✓ 全套已匹配' : `缺 ${outfit.missingCount} 件`}
        </span>
      </div>

      <div class="outfit-intensity-bar">
        <span>🏃 ${esc(outfit.intensityLabel)}</span>
        <span class="tabular">参考穿衣温度 ${outfit.effectiveTemp}°C</span>
      </div>

      <div class="outfit-list">
        ${outfit.recommendations
          .map((rec) => {
            if (rec.matchedItem) {
              const it = rec.matchedItem;
              return `
                <div class="outfit-slot-card matched">
                  <div class="outfit-slot-left">
                    <span class="outfit-slot-icon">${rec.icon}</span>
                    <div style="min-width:0;">
                      <div class="outfit-slot-cat">${esc(rec.label)} ${rec.fitOk ? '· 温度刚好' : '· 温区略偏（可凑合穿）'}</div>
                      <div class="outfit-slot-name">${esc(it.name)}</div>
                      <div class="outfit-tag-row">
                        <span class="mini-tag platform">${esc(it.platform || '衣柜')}</span>
                        <span class="mini-tag">${it.tempMin}~${it.tempMax}°C</span>
                        ${(it.tags || []).slice(0, 3).map((t) => `<span class="mini-tag">${esc(t)}</span>`).join('')}
                        ${!rec.fitOk ? `<span class="mini-tag warn">更理想：${esc(rec.expected)}</span>` : ''}
                      </div>
                    </div>
                  </div>
                  <button type="button" class="btn-tiny" data-toggle-laundry="${esc(it.id)}">🧺 换/洗</button>
                </div>
              `;
            }
            return `
              <div class="outfit-slot-card missing">
                <div class="outfit-slot-left">
                  <span class="outfit-slot-icon">${rec.icon}</span>
                  <div style="min-width:0;">
                    <div class="outfit-slot-cat" style="color:var(--amber);">${esc(rec.label)} · 衣柜暂无可用${rec.laundryCount ? `（${rec.laundryCount} 件清洗中）` : ''}</div>
                    <div class="outfit-slot-name">建议穿搭：${esc(rec.expected)}</div>
                    <div class="outfit-slot-sub">点下方导入淘宝/京东/支付宝购买记录，或手动补录</div>
                  </div>
                </div>
                <button type="button" class="btn-tiny" data-open-add-gear="${esc(rec.categoryId)}">+ 补录</button>
              </div>
            `;
          })
          .join('')}
      </div>

      <ul class="outfit-tip-list">
        ${outfit.tips.map((tip) => `<li>• ${esc(tip)}</li>`).join('')}
      </ul>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">导入各大平台购买记录</h2>
          <p class="card-sub">纯本地识别过滤，不索取电商账号密码，零风控</p>
        </div>
      </div>
      <div class="import-grid">
        <button type="button" class="import-tile" data-action="trigger-bill-csv">
          <span class="import-tile-ico">📄</span>
          <span class="import-tile-title">支付宝 / 微信<br/>账单 CSV</span>
          <span class="import-tile-sub">自动识别 UTF-8 / GBK</span>
        </button>
        <button type="button" class="import-tile" data-action="open-paste-import">
          <span class="import-tile-ico">📋</span>
          <span class="import-tile-title">淘宝 / 京东<br/>拼多多 / 得物</span>
          <span class="import-tile-sub">批量粘贴订单提取</span>
        </button>
        <button type="button" class="import-tile" data-action="open-add-gear">
          <span class="import-tile-ico">⚡</span>
          <span class="import-tile-title">常用模板<br/>手动补录</span>
          <span class="import-tile-sub">1 秒勾选常见装备</span>
        </button>
      </div>
      <input type="file" id="bill-csv-input" accept=".csv,.txt,text/csv" class="hidden" />
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">我的跑步衣柜（${items.length} 件）</h2>
          <p class="card-sub">标记「清洗中」后推荐会自动改选其他备选装备</p>
        </div>
        ${items.length ? `<button type="button" class="btn-tiny danger" data-action="clear-wardrobe">清空</button>` : ''}
      </div>

      <div class="filter-pills">
        <button type="button" class="filter-chip ${wardrobeCategoryFilter === 'all' ? 'active' : ''}" data-wardrobe-filter="all">全部 (${items.length})</button>
        ${GEAR_CATEGORIES.map((c) => {
          const cnt = items.filter((it) => it.category === c.id).length;
          return `<button type="button" class="filter-chip ${wardrobeCategoryFilter === c.id ? 'active' : ''}" data-wardrobe-filter="${c.id}">${c.icon} ${c.label}${cnt ? ` (${cnt})` : ''}</button>`;
        }).join('')}
      </div>

      ${
        filteredItems.length === 0
          ? `<div class="note-box">当前分类还没有装备。点上方「淘宝/京东批量粘贴」即可 1 键用示例订单体验智能提取，或导入你的支付宝/微信账单 CSV！</div>`
          : filteredItems
              .map((it) => {
                const cat = CATEGORY_MAP[it.category] || GEAR_CATEGORIES[0];
                return `
                  <div class="gear-card ${it.inLaundry ? 'laundry' : ''}">
                    <div style="min-width:0;flex:1;">
                      <div style="font-size:11px;color:var(--ink-muted);font-weight:700;">${cat.icon} ${esc(cat.label)} · 适温 ${it.tempMin}~${it.tempMax}°C</div>
                      <div style="font-size:13.5px;font-weight:700;margin-top:2px;word-break:break-word;">${esc(it.name)}</div>
                      <div class="outfit-tag-row">
                        <span class="mini-tag platform">${esc(it.platform || '手动')}</span>
                        ${it.price ? `<span class="mini-tag">¥${it.price}</span>` : ''}
                        ${it.purchaseDate ? `<span class="mini-tag">${esc(it.purchaseDate)}</span>` : ''}
                        ${(it.tags || []).map((t) => `<span class="mini-tag">${esc(t)}</span>`).join('')}
                        ${it.inLaundry ? `<span class="mini-tag warn">🧺 清洗中</span>` : ''}
                      </div>
                    </div>
                    <div class="gear-actions">
                      <button type="button" class="btn-tiny ${it.inLaundry ? 'active' : ''}" data-toggle-laundry="${esc(it.id)}">${it.inLaundry ? '洗好了' : '🧺 清洗中'}</button>
                      <button type="button" class="btn-tiny danger" data-delete-gear="${esc(it.id)}">删除</button>
                    </div>
                  </div>
                `;
              })
              .join('')
      }
    </section>
  `;
}

// ======================== TAB 2: STRENGTH & TIMER ========================
function renderStrength() {
  const info = formatDateCN(selectedDate);
  const tState = timer.getState();
  const prog = getStrengthProgress(selectedDate);
  const exList = getAllExercises();
  const r = 42;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - tState.progress);

  const exerciseCards = exList
    .map((ex, idx) => {
      const checks = getExerciseChecks(selectedDate, ex);
      const allDone = checks.every(Boolean);
      const isCustom = idx >= DEFAULT_STRENGTH_EXERCISES.length;

      const setButtons = checks
        .map(
          (done, sIdx) => `
          <button type="button" class="set-btn ${done ? 'done' : ''}" data-toggle-set="${ex.id}" data-set-idx="${sIdx}">
            <span>${done ? '✓ ' : ''}第 ${sIdx + 1} 组</span>
            <span class="set-btn-sub">${esc(ex.repsText)}</span>
          </button>
        `
        )
        .join('');

      return `
        <article class="ex-card ${allDone ? 'all-done' : ''}">
          <div class="ex-head">
            <div>
              <h3 class="ex-name">${idx + 1}. ${esc(ex.name)}</h3>
              <div class="ex-target">${esc(ex.target)} · 组间休 ${ex.restSeconds}s</div>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <span class="badge ${allDone ? 'badge-done' : 'badge-rest'} tabular">${checks.filter(Boolean).length}/${checks.length} 组</span>
              ${isCustom ? `<button type="button" class="btn-outline btn-sm" data-delete-ex="${ex.id}">删</button>` : ''}
            </div>
          </div>
          <p class="ex-cue">${esc(ex.cue)}</p>
          <div class="set-grid">${setButtons}</div>
          ${
            ex.mode === 'timed'
              ? `<div class="timed-launch">
                  <button type="button" class="btn btn-coral btn-sm" style="width:100%;" data-start-work="${ex.id}" data-seconds="${ex.workSeconds || 45}">
                    ▶ 启动 ${ex.workSeconds || 45} 秒「${esc(ex.name)}」动作倒计时（结束后自动进休息）
                  </button>
                </div>`
              : ''
          }
        </article>
      `;
    })
    .join('');

  return `
    <section class="timer-card">
      <div class="timer-top">
        <div class="timer-ring-wrap">
          <svg class="timer-ring-svg" viewBox="0 0 96 96">
            <circle class="timer-ring-bg" cx="48" cy="48" r="${r}"></circle>
            <circle id="timer-ring-fg" class="timer-ring-fg ${tState.mode === 'work' ? 'work' : ''}" cx="48" cy="48" r="${r}" style="stroke-dasharray:${circ};stroke-dashoffset:${offset};"></circle>
          </svg>
          <div class="timer-ring-text">
            <div id="timer-digits" class="timer-digits tabular">${formatMMSS(tState.remainingSeconds)}</div>
          </div>
        </div>
        <div class="timer-meta">
          <div id="timer-mode-badge" class="timer-mode-badge ${tState.mode === 'work' ? 'work' : ''}">${tState.running ? (tState.mode === 'work' ? '动作计时中' : '组间休息中') : '准备就绪'}</div>
          <div id="timer-label-text" class="timer-label-text">${esc(tState.label)}</div>
          <div class="timer-controls">
            <button type="button" id="timer-btn-primary" class="btn-timer primary ${tState.mode === 'work' ? 'work' : ''}" data-timer-action="toggle">${tState.running ? '暂停' : '开始'}</button>
            <button type="button" class="btn-timer tabular" data-timer-action="add15">+15s</button>
            <button type="button" class="btn-timer" data-timer-action="reset">重置</button>
            <button type="button" id="timer-btn-mute" class="btn-timer" data-timer-action="mute" aria-label="静音切换">${tState.muted ? '🔇' : '🔊'}</button>
          </div>
        </div>
      </div>
      <div class="timer-presets">
        ${[30, 45, 60, 90]
          .map(
            (sec) =>
              `<button type="button" class="preset-chip tabular ${state.strengthRestSec === sec ? 'active' : ''}" data-timer-preset="${sec}">休 ${sec}s</button>`
          )
          .join('')}
        <button type="button" class="preset-chip plank tabular" data-timer-plank="45">🔥 平板 45s</button>
        <button type="button" class="preset-chip plank tabular" data-timer-plank="60">🔥 平板 60s</button>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">${info.md} 下肢防伤护甲</h2>
          <div class="section-label">点选任意组数自动启动组间倒计时 · 已完成 ${prog.done}/${prog.total} 组</div>
        </div>
        <button type="button" class="btn-outline btn-sm" data-action="reset-strength-day">清空今日</button>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${prog.pct}%;background:var(--coral);"></div></div>
      <div class="mode-toggle">
        <button type="button" class="mode-btn ${state.strengthMode === 'standard' ? 'active' : ''}" data-strength-mode="standard">标准模式（3 组 · 15分钟）</button>
        <button type="button" class="mode-btn ${state.strengthMode === 'light' ? 'active' : ''}" data-strength-mode="light">疲劳减量（1~2 组 · 保护）</button>
      </div>
    </section>

    ${exerciseCards}

    <div class="btn-row">
      <button type="button" class="btn btn-primary btn-full" data-action="finish-strength-day">✓ 记入 ${info.md} 打卡完成</button>
      <button type="button" class="btn btn-secondary" data-action="open-add-exercise">+ 加动作</button>
    </div>
  `;
}

// ======================== TAB 3: 12-WEEK PLAN ========================
function renderPlanChart(weeks) {
  const maxKm = Math.max(...weeks.map((w) => Math.max(w.plannedKm, getWeekStats(w).actualKm)), 54);
  const w = 360;
  const h = 144;
  const padL = 4;
  const padR = 4;
  const padT = 18;
  const padB = 24;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const step = innerW / weeks.length;
  const barW = Math.min(weeks.length > 12 ? 15 : 20, step * 0.64);
  const topFontSize = weeks.length > 12 ? 7.5 : 8.5;
  const labelFontSize = weeks.length > 12 ? 8.5 : 9.5;

  const bars = weeks
    .map((wk, i) => {
      const ws = getWeekStats(wk);
      const x = padL + i * step + (step - barW) / 2;
      const planH = (wk.plannedKm / maxKm) * innerH;
      const actH = (ws.actualKm / maxKm) * innerH;
      const planY = padT + innerH - planH;
      const actY = padT + innerH - actH;
      const planColor = wk.isDeload ? '#DBEAFE' : '#E6E3DA';
      const actColor = wk.isDeload ? '#2563EB' : '#0D9488';
      return `
        <g data-jump-week="${wk.week}" style="cursor:pointer;">
          <rect x="${x}" y="${planY}" width="${barW}" height="${planH}" rx="4" fill="${planColor}" />
          ${actH > 0 ? `<rect x="${x}" y="${actY}" width="${barW}" height="${actH}" rx="4" fill="${actColor}" />` : ''}
          <text x="${x + barW / 2}" y="${planY - 4}" text-anchor="middle" font-size="${topFontSize}" fill="#64748B">${wk.plannedKm}</text>
          <text x="${x + barW / 2}" y="${h - 7}" text-anchor="middle" font-size="${labelFontSize}" font-weight="${wk.isDeload ? '700' : '600'}" fill="${wk.isDeload ? '#2563EB' : '#525B69'}">W${wk.week}</text>
        </g>
      `;
    })
    .join('');

  return `
    <div class="chart-wrap">
      <svg viewBox="0 0 ${w} ${h}" width="100%" style="display:block;">
        ${bars}
      </svg>
    </div>
    <div style="display:flex;gap:14px;font-size:11px;color:var(--ink-muted);margin-top:4px;flex-wrap:wrap;">
      <span>■ 浅灰：计划跑量(km)</span>
      <span style="color:var(--accent-dark);">■ 翠绿：实际已完成</span>
      <span style="color:var(--blue);">■ 蓝色：W4/W8/W12/W14 减量与赛周</span>
    </div>
  `;
}

function renderPlan() {
  const { weeks } = getSchedule();
  let totalPlannedKm = 0;
  let totalActualKm = 0;
  let totalDoneDays = 0;
  for (const w of weeks) {
    totalPlannedKm += w.plannedKm;
    const ws = getWeekStats(w);
    totalActualKm += ws.actualKm;
    for (const d of w.days) {
      if (state.checkins[d.date]?.completed) totalDoneDays += 1;
    }
  }

  const filteredWeeks = weeks.filter((w) => {
    if (selectedPhase === 'p1') return w.week <= 4;
    if (selectedPhase === 'p2') return w.week >= 5 && w.week <= 8;
    if (selectedPhase === 'p3') return w.week >= 9 && w.week <= 12;
    if (selectedPhase === 'p4') return w.week >= 13;
    return true;
  });

  const weekCards = filteredWeeks
    .map((w) => {
      const ws = getWeekStats(w);
      const isOpen = expandedWeeks.has(w.week);
      const rows = isOpen
        ? `<div class="week-card-body">
            ${w.days
              .map((d) => {
                const fi = formatDateCN(d.date);
                const c = state.checkins[d.date];
                const badge =
                  c && c.completed
                    ? `<span class="badge badge-done">✓ ${c.actualKm ? c.actualKm + 'km' : '已完'}</span>`
                    : d.type === 'run'
                      ? `<span class="badge badge-run">${d.distanceKm} km</span>`
                      : d.type === 'strength'
                        ? `<span class="badge badge-strength">力量</span>`
                        : `<span class="badge badge-rest">休</span>`;
                return `
                  <div class="plan-day-row">
                    <div class="plan-day-left" data-goto-date="${d.date}" style="cursor:pointer;">
                      <div class="plan-date-col">
                        <div class="plan-date-md tabular">${fi.short}</div>
                        <div class="plan-date-dow">${fi.weekday}</div>
                      </div>
                      <div style="min-width:0;flex:1;">
                        <div class="plan-day-title">${esc(d.title)}</div>
                        <div class="plan-day-sub">${esc(d.hrZone || d.paceRef || '')}</div>
                      </div>
                    </div>
                    ${badge}
                  </div>
                `;
              })
              .join('')}
          </div>`
        : '';

      return `
        <section class="week-card" id="week-card-${w.week}">
          <button type="button" class="week-card-head" data-toggle-week="${w.week}">
            <div>
              <div style="display:flex;align-items:center;gap:6px;">
                <strong>第 ${w.week} 周</strong>
                <span class="badge ${w.isDeload ? 'badge-deload' : 'badge-rest'}">${esc(w.phase)}</span>
              </div>
              <div class="section-label tabular" style="margin-top:3px;">${w.startDate.slice(5)} ~ ${w.endDate.slice(5)} · 跑步 ${ws.doneRuns}/${ws.plannedRuns} 次</div>
            </div>
            <div style="text-align:right;">
              <div class="tabular" style="font-size:14px;font-weight:800;color:var(--accent-dark);">${ws.actualKm} / ${ws.plannedKm} km</div>
              <div class="section-label">${isOpen ? '收起 ▲' : '展开 ▼'}</div>
            </div>
          </button>
          ${rows}
        </section>
      `;
    })
    .join('');

  const marathonRoadmapHtml = `
    <section class="card">
      <div class="card-header">
        <h2 class="card-title">🏁 下半程路线：2027 秋季首场全马（42.195 km · 高强拉满版）</h2>
        <span class="badge badge-strength">目标 3:35~3:50</span>
      </div>
      <div class="section-label" style="margin-bottom:10px;">先用 15 周冲刺 2/28 南京仙林半马（1:45~1:52），再经 4 阶段稳步进阶至秋季全马强势破 4：</div>
      <div class="list-stack">
        ${FULL_MARATHON_ROADMAP.map(
          (m) => `
          <div class="run-item" style="align-items:flex-start;">
            <div class="run-item-main">
              <div class="run-item-title">${esc(m.code)} · ${esc(m.title)}</div>
              <div class="run-item-sub" style="margin-top:2px;">${esc(m.period)} · 长距离 ${esc(m.longRun)}</div>
              <div class="run-item-sub" style="margin-top:3px;color:var(--ink-secondary);line-height:1.45;">${esc(m.focus)}</div>
            </div>
            <div class="run-item-right" style="flex-shrink:0;">
              <span class="badge badge-run">${esc(m.targetKm)}</span>
            </div>
          </div>
        `
        ).join('')}
      </div>
    </section>
  `;

  return `
    <section class="card">
      <div class="card-header">
        <h2 class="card-title">15 周半马科学拉满总览（2/28 仙林半马 · 破2 / 视 01-10 定标冲 1:48~1:54）</h2>
        <span class="badge badge-run tabular">已打卡 ${totalDoneDays} 天</span>
      </div>
      <div class="metric-strip tabular" style="margin-bottom:10px;">
        <div class="metric-box">
          <div class="metric-label">累计实跑</div>
          <div class="metric-val accent">${totalActualKm.toFixed(1)} km</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">15周总计划</div>
          <div class="metric-val">${totalPlannedKm.toFixed(1)} km</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">总完成率</div>
          <div class="metric-val">${totalPlannedKm ? Math.round((totalActualKm / totalPlannedKm) * 100) : 0}%</div>
        </div>
      </div>
      ${renderPlanChart(weeks)}
    </section>

    <div class="phase-tabs">
      <button type="button" class="phase-chip ${selectedPhase === 'all' ? 'active' : ''}" data-phase="all">全部 15 周</button>
      <button type="button" class="phase-chip ${selectedPhase === 'p1' ? 'active' : ''}" data-phase="p1">阶段一（W1-4 适应）</button>
      <button type="button" class="phase-chip ${selectedPhase === 'p2' ? 'active' : ''}" data-phase="p2">阶段二（W5-8 阈值+10K）</button>
      <button type="button" class="phase-chip ${selectedPhase === 'p3' ? 'active' : ''}" data-phase="p3">阶段三（W9-12 半马专项）</button>
      <button type="button" class="phase-chip ${selectedPhase === 'p4' ? 'active' : ''}" data-phase="p4">阶段四（W13-15 巅峰正赛）</button>
    </div>

    ${weekCards}
    ${marathonRoadmapHtml}
  `;
}

// ======================== TAB 4: SYNC & SETTINGS ========================
function renderSync() {
  const icu = state.icu;
  const lastSyncStr = icu.lastSync
    ? new Date(icu.lastSync).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    : '尚未同步';

  const recentRunsHtml =
    icu.runs && icu.runs.length
      ? icu.runs
          .slice(0, 8)
          .map(
            (r) => `
          <div class="run-item">
            <div class="run-item-main">
              <div class="run-item-title">${esc(r.date)} · ${esc(r.name)}</div>
              <div class="run-item-sub tabular">配速 ${esc(r.paceText)} · 均心率 ${r.avgHr ?? '--'} bpm${r.cadenceSpm ? ' · 步频 ' + r.cadenceSpm : ''}${r.elevationM ? ' · 爬升 ' + r.elevationM + 'm' : ''}</div>
            </div>
            <div class="run-item-right">
              <div class="run-item-km tabular">${r.distanceKm} km</div>
              <div class="run-item-sub tabular">${r.durationMin} 分钟</div>
            </div>
          </div>
        `
          )
          .join('')
      : '<div class="section-label">填写上方 Intervals.icu 凭证并点击同步后，这里会自动展示你的华为手表历史跑步记录，并自动匹配到对应日期打卡。</div>';

  const recentWellnessHtml =
    icu.wellness && icu.wellness.length
      ? icu.wellness
          .slice(0, 7)
          .map(
            (w) => `
          <div class="run-item">
            <div class="run-item-main">
              <div class="run-item-title tabular">${esc(w.date)}</div>
              <div class="run-item-sub tabular">睡眠 ${w.sleepHours ?? '--'}h${w.sleepScore ? '（评分 ' + w.sleepScore + '）' : ''} · 步数 ${w.steps ?? '--'}${w.vo2max ? ' · VO2max ' + w.vo2max : ''}</div>
            </div>
            <div class="run-item-right">
              <div class="tabular" style="font-size:14px;font-weight:700;color:${w.restingHr && w.restingHr >= state.rhrBaseline + 5 ? 'var(--amber)' : 'var(--ink)'};">静息 ${w.restingHr ?? '--'}</div>
              <div class="run-item-sub tabular">CTL ${w.ctl ?? '--'} / ATL ${w.atl ?? '--'}</div>
            </div>
          </div>
        `
          )
          .join('')
      : '';

  return `
    <section class="card">
      <div class="card-header">
        <h2 class="card-title">Intervals.icu 华为同步</h2>
        <span class="section-label" style="white-space:nowrap;">${esc(lastSyncStr)}</span>
      </div>
      <p class="section-label" style="margin:0 0 12px;line-height:1.5;">
        凭证仅保存在当前设备的浏览器本地（localStorage）。同步后自动拉取：近 30 天华为跑步记录、14 天静息心率/睡眠、以及未来 35 天 Intervals.icu 云端日历课表（以后调整云端课表，点一下同步即自动更新，无需重新部署）。
      </p>
      <div class="form-stack">
        <div class="form-grid-2">
          <div class="field">
            <label for="icu-athlete-id">Athlete ID</label>
            <input id="icu-athlete-id" class="input" type="text" placeholder="例如 i123456" value="${esc(icu.athleteId)}" />
          </div>
          <div class="field">
            <label for="icu-api-key">API Key</label>
            <input id="icu-api-key" class="input" type="password" placeholder="粘贴你的 API Key" value="${esc(icu.apiKey)}" />
          </div>
        </div>
        ${syncError ? `<div class="light-card light-red" style="margin:0;">${esc(syncError)}</div>` : ''}
        <button type="button" class="btn btn-primary btn-full" data-action="sync-icu" ${syncing ? 'disabled' : ''}>
          ${syncing ? '正在同步手表记录与云端课表...' : '🔄 保存凭证并立即同步'}
        </button>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">已同步的云端课表（未来 35 天）</h2>
        <span class="section-label tabular">${Object.keys(icu.calendarOverrides || {}).length} 天</span>
      </div>
      <div class="list-stack">
        ${
          Object.keys(icu.calendarOverrides || {}).length
            ? Object.values(icu.calendarOverrides)
                .sort((a, b) => a.date.localeCompare(b.date))
                .slice(0, 10)
                .map(
                  (ev) => `
                <div class="run-item" data-goto-date="${ev.date}" style="cursor:pointer;">
                  <div class="run-item-main">
                    <div class="run-item-title">${esc(ev.date)} · ${esc(ev.title)}</div>
                    <div class="run-item-sub">${esc(ev.hrZone || ev.paceRef || '')}</div>
                  </div>
                  <div class="run-item-right">
                    <span class="badge ${ev.type === 'run' ? 'badge-run' : ev.type === 'strength' ? 'badge-strength' : 'badge-rest'}">${ev.type === 'run' && ev.distanceKm ? ev.distanceKm + ' km' : ev.type === 'strength' ? '力量' : '备忘'}</span>
                  </div>
                </div>
              `
                )
                .join('')
            : '<div class="section-label">点击上方同步后，Intervals.icu 日历中最新调整的跑步课表与力量备忘会自动拉取到这里并同步更新「今日」和「计划路线」。</div>'
        }
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">已同步的华为跑步记录</h2>
        <span class="section-label tabular">${(icu.runs || []).length} 条</span>
      </div>
      <div class="list-stack">${recentRunsHtml}</div>
    </section>

    ${
      recentWellnessHtml
        ? `<section class="card">
            <div class="card-header">
              <h2 class="card-title">近 7 天恢复状态（睡眠 · 静息心率）</h2>
            </div>
            <div class="list-stack">${recentWellnessHtml}</div>
          </section>`
        : ''
    }

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">基础设置与数据备份</h2>
      </div>
      <div class="form-stack">
        <div class="form-grid-2">
          <div class="field">
            <label for="cfg-start-date">第 1 周开跑日期</label>
            <input id="cfg-start-date" class="input tabular" type="date" value="${esc(state.startDate)}" />
          </div>
          <div class="field">
            <label for="cfg-rhr-base">静息心率基线 (bpm)</label>
            <input id="cfg-rhr-base" class="input tabular" type="number" value="${state.rhrBaseline}" />
          </div>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-secondary btn-full" data-action="save-settings">保存基础设置</button>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-outline btn-full" data-action="export-json">⬇ 导出备份</button>
          <button type="button" class="btn btn-outline btn-full" data-action="import-json">⬆ 导入恢复</button>
          <input id="import-file-input" type="file" accept="application/json" class="hidden" />
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-outline btn-full" data-action="force-refresh-pwa">🔃 强制刷新新版缓存</button>
        </div>
      </div>
    </section>

    ${(() => {
      const env = getPwaInstallEnv();
      const statusBadge = env.isStandalone
        ? '<span class="badge badge-done">✓ 已安装</span>'
        : env.canPrompt
          ? '<span class="badge badge-run">可一键安装</span>'
          : env.isInApp
            ? '<span class="badge badge-deload">内置浏览器限制</span>'
            : env.isInsecureLan
              ? '<span class="badge badge-deload">需 HTTPS 链接</span>'
              : '<span class="badge badge-rest">支持安装</span>';
      const actionBtn = !env.isStandalone
        ? `<div class="btn-row" style="margin-bottom:12px;">
             <button type="button" class="btn btn-primary btn-full" data-action="install-pwa">${env.canPrompt ? '📲 立即一键安装到桌面' : '📲 打开手机安装指引'}</button>
           </div>`
        : '';
      return `
        <section class="card">
          <div class="card-header">
            <h2 class="card-title">📱 添加到手机桌面（PWA 安装）</h2>
            ${statusBadge}
          </div>
          ${actionBtn}
          <ul class="step-list" style="margin-bottom:0;">
            <li><span class="step-bullet"></span><span><strong>微信 / QQ 打开时</strong>：点右上角 <code>···</code> →「在浏览器中打开」，切到系统浏览器再安装。</span></li>
            <li><span class="step-bullet"></span><span><strong>华为 / 鸿蒙 / 安卓（Chrome / Edge / 华为浏览器）</strong>：点击菜单 <code>⋮</code> 或 <code>≡</code> →「添加到桌面 / 安装应用」，若不弹出请检查系统设置是否允许浏览器「创建桌面快捷方式」。</span></li>
            <li><span class="step-bullet"></span><span><strong>苹果 iPhone（Safari）</strong>：点击底部中间「分享」图标 → 向下滑动选择「添加到主屏幕」。</span></li>
          </ul>
        </section>
      `;
    })()}
  `;
}

// ======================== MODALS ========================
function openModal(html) {
  const backdrop = document.getElementById('modal-backdrop');
  const sheet = document.getElementById('modal-sheet');
  sheet.innerHTML = html;
  backdrop.classList.remove('hidden');
  backdrop.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  const backdrop = document.getElementById('modal-backdrop');
  backdrop.classList.add('hidden');
  backdrop.setAttribute('aria-hidden', 'true');
}

function openCheckinModal(dateStr) {
  const { day } = getDayPlan(dateStr);
  const fi = formatDateCN(dateStr);
  const c = state.checkins[dateStr] || {};
  const well = getWellnessForDate(dateStr);
  openModal(`
    <div class="modal-head">
      <h3 class="modal-title">${fi.md} 打卡 · ${esc(day.title)}</h3>
      <button type="button" class="btn-close" data-close-modal>✕</button>
    </div>
    <form id="checkin-form" class="form-stack">
      <div class="form-grid-2">
        <div class="field">
          <label>实际距离 (km)</label>
          <input name="actualKm" class="input tabular" type="number" step="0.01" placeholder="${day.distanceKm || '0'}" value="${c.actualKm ?? (day.type === 'run' ? day.distanceKm : '')}" />
        </div>
        <div class="field">
          <label>总用时 (分钟)</label>
          <input name="durationMin" class="input tabular" type="number" placeholder="如 25" value="${c.durationMin ?? ''}" />
        </div>
      </div>
      <div class="form-grid-2">
        <div class="field">
          <label>平均心率 (bpm)</label>
          <input name="avgHr" class="input tabular" type="number" placeholder="如 146" value="${c.avgHr ?? ''}" />
        </div>
        <div class="field">
          <label>平均配速 (选填)</label>
          <input name="paceText" class="input tabular" type="text" placeholder="如 6:35 /km" value="${esc(c.paceText || '')}" />
        </div>
      </div>
      <div class="form-grid-2">
        <div class="field">
          <label>主观体感 RPE (1轻松~5力竭)</label>
          <select name="rpe" class="select">
            ${[1, 2, 3, 4, 5]
              .map(
                (v) =>
                  `<option value="${v}" ${(c.rpe || 2) === v ? 'selected' : ''}>${v} - ${['极轻松', '轻松舒适', '中等有感', '比较吃力', '接近力竭'][v - 1]}</option>`
              )
              .join('')}
          </select>
        </div>
        <div class="field">
          <label>膝/小腿痛感 (0无痛~10剧痛)</label>
          <input name="pain" class="input tabular" type="number" min="0" max="10" value="${well.pain ?? 0}" />
        </div>
      </div>
      <div class="field">
        <label>训练备注（呼吸、步频、腿部感受等）</label>
        <textarea name="notes" class="textarea" placeholder="记录今天的体感、天气或配速表现...">${esc(c.notes || '')}</textarea>
      </div>
      <div class="btn-row">
        <button type="submit" class="btn btn-primary btn-full">✓ 保存打卡</button>
        ${c.completed ? '<button type="button" class="btn btn-outline" data-action="uncheck-day">取消打卡</button>' : ''}
      </div>
    </form>
  `);
}

function openEditDayModal(dateStr) {
  const { day } = getDayPlan(dateStr);
  const fi = formatDateCN(dateStr);
  openModal(`
    <div class="modal-head">
      <h3 class="modal-title">调整 ${fi.md} 课表</h3>
      <button type="button" class="btn-close" data-close-modal>✕</button>
    </div>
    <form id="edit-day-form" class="form-stack">
      <div class="field">
        <label>训练标题</label>
        <input name="title" class="input" type="text" required value="${esc(day.title)}" />
      </div>
      <div class="form-grid-2">
        <div class="field">
          <label>类型</label>
          <select name="type" class="select">
            <option value="run" ${day.type === 'run' ? 'selected' : ''}>跑步训练</option>
            <option value="strength" ${day.type === 'strength' ? 'selected' : ''}>防伤力量</option>
            <option value="rest" ${day.type === 'rest' ? 'selected' : ''}>休跑恢复</option>
          </select>
        </div>
        <div class="field">
          <label>目标距离 (km)</label>
          <input name="distanceKm" class="input tabular" type="number" step="0.5" value="${day.distanceKm || 0}" />
        </div>
      </div>
      <div class="form-grid-2">
        <div class="field">
          <label>目标心率/强度</label>
          <input name="hrZone" class="input" type="text" value="${esc(day.hrZone || '')}" />
        </div>
        <div class="field">
          <label>参考配速/时长</label>
          <input name="paceRef" class="input" type="text" value="${esc(day.paceRef || '')}" />
        </div>
      </div>
      <div class="field">
        <label>说明备注</label>
        <textarea name="note" class="textarea">${esc(day.note || '')}</textarea>
      </div>
      <div class="btn-row">
        <button type="submit" class="btn btn-primary btn-full">保存调整</button>
        ${state.customDays[dateStr] ? '<button type="button" class="btn btn-outline" data-action="reset-day-plan">恢复默认</button>' : ''}
      </div>
    </form>
  `);
}

function openAddExerciseModal() {
  openModal(`
    <div class="modal-head">
      <h3 class="modal-title">添加自定义力量 / 拉伸动作</h3>
      <button type="button" class="btn-close" data-close-modal>✕</button>
    </div>
    <form id="add-ex-form" class="form-stack">
      <div class="field">
        <label>动作名称</label>
        <input name="name" class="input" type="text" required placeholder="如 死虫式核心 / 泡沫轴滚小腿" />
      </div>
      <div class="field">
        <label>训练目标 / 保护部位</label>
        <input name="target" class="input" type="text" placeholder="如 核心稳定 · 放松小腿" />
      </div>
      <div class="form-grid-2">
        <div class="field">
          <label>组数</label>
          <input name="sets" class="input tabular" type="number" min="1" max="8" value="3" />
        </div>
        <div class="field">
          <label>组间休息 (秒)</label>
          <input name="restSeconds" class="input tabular" type="number" min="15" max="180" value="45" />
        </div>
      </div>
      <div class="form-grid-2">
        <div class="field">
          <label>计数方式</label>
          <select name="mode" class="select">
            <option value="reps">按次数（如 15 次）</option>
            <option value="timed">按倒计时（如 45 秒）</option>
          </select>
        </div>
        <div class="field">
          <label>每组目标（文本或秒数）</label>
          <input name="repsText" class="input" type="text" value="15 次" />
        </div>
      </div>
      <div class="field">
        <label>动作要点</label>
        <textarea name="cue" class="textarea" placeholder="写一句提醒自己的标准动作要领..."></textarea>
      </div>
      <button type="submit" class="btn btn-primary btn-full">添加到列表</button>
    </form>
  `);
}

function openPasteImportModal() {
  openModal(`
    <div class="modal-head">
      <h3 class="modal-title">粘贴电商订单提取装备</h3>
      <button type="button" class="btn-close" data-close-modal>✕</button>
    </div>
    <p class="modal-sub" style="margin-bottom:10px;font-size:12.5px;color:var(--ink-secondary);">
      在淘宝 / 京东 / 拼多多 / 得物「我的订单」复制商品文本粘贴到下方，会自动过滤外卖、话费等无关消费。
    </p>
    <form id="paste-import-form" class="form-stack">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <select name="platform" class="select" style="width:auto;padding:6px 10px;font-size:12.5px;">
          <option value="自动识别">平台：自动识别</option>
          ${PLATFORMS.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join('')}
        </select>
        <button type="button" class="btn-tiny" data-action="fill-sample-orders">✨ 填入示例订单体验</button>
      </div>
      <div class="field">
        <textarea id="paste-order-textarea" name="orderText" class="textarea" rows="7" required placeholder="示例：&#10;【淘宝】特步两千公里3代跑步鞋 ¥269&#10;【京东】迪卡侬秋冬速干跑步长袖 ¥99&#10;【得物】画跑夜跑反光防风皮肤衣 ¥189"></textarea>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-outline" data-close-modal>取消</button>
        <button type="submit" class="btn btn-primary">智能提取装备</button>
      </div>
    </form>
  `);
}

function openCandidateReviewModal(sourceLabel) {
  const matchedCnt = pendingImportCandidates.filter((c) => c.matched).length;
  openModal(`
    <div class="modal-head">
      <h3 class="modal-title">确认导入（${esc(sourceLabel)}）</h3>
      <button type="button" class="btn-close" data-close-modal>✕</button>
    </div>
    <p style="font-size:12.5px;color:var(--ink-secondary);margin:0 0 6px;">
      已智能识别 <strong>${matchedCnt}</strong> 件跑步穿戴装备（默认已勾选），可自由增减或微调分类：
    </p>
    <div class="candidate-list">
      ${
        pendingImportCandidates.length === 0
          ? `<div class="note-box">未识别到跑步穿戴商品。你可以直接用「常用模板 / 手动补录」添加，或确认粘贴内容包含商品标题。</div>`
          : pendingImportCandidates
              .map(
                (c, idx) => `
            <label class="candidate-row">
              <input type="checkbox" data-candidate-idx="${idx}" ${c.selected ? 'checked' : ''} style="margin-top:3px;width:18px;height:18px;accent-color:var(--accent);" />
              <div style="min-width:0;flex:1;">
                <div style="font-weight:700;color:var(--ink);word-break:break-word;">${esc(c.name)}</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:4px;">
                  <select data-candidate-cat="${idx}" class="select" style="width:auto;padding:3px 6px;font-size:11.5px;">
                    ${GEAR_CATEGORIES.map((g) => `<option value="${g.id}" ${c.category === g.id ? 'selected' : ''}>${g.icon} ${g.label}</option>`).join('')}
                  </select>
                  <span class="mini-tag platform">${esc(c.platform)}</span>
                  <span class="mini-tag">${c.tempMin}~${c.tempMax}°C</span>
                  ${c.price ? `<span class="mini-tag">¥${c.price}</span>` : ''}
                  ${!c.matched ? `<span class="mini-tag warn">非典型运动品</span>` : ''}
                </div>
              </div>
            </label>
          `
              )
              .join('')
      }
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-outline" data-close-modal>取消</button>
      <button type="button" class="btn btn-primary" data-action="confirm-import-candidates">加入我的衣柜</button>
    </div>
  `);
}

function openAddGearModal(defaultCat = 'base_top') {
  const cat = CATEGORY_MAP[defaultCat] || GEAR_CATEGORIES[0];
  openModal(`
    <div class="modal-head">
      <h3 class="modal-title">快速添加跑步装备</h3>
      <button type="button" class="btn-close" data-close-modal>✕</button>
    </div>
    <p style="font-size:12px;color:var(--ink-secondary);margin:0 0 8px;">点下方常用模板 1 秒加入衣柜，或在下方自定义填写：</p>
    <div class="template-chips">
      ${STARTER_GEAR_TEMPLATES.map(
        (tpl, idx) => `<button type="button" class="template-chip" data-add-template="${idx}">+ ${esc(tpl.name)}</button>`
      ).join('')}
    </div>
    <form id="add-gear-form" class="form-stack">
      <div class="field">
        <label>装备名称</label>
        <input name="name" class="input" required placeholder="如：特步两千公里3代 / 迪卡侬皮肤衣" />
      </div>
      <div class="form-grid-2">
        <div class="field">
          <label>装备分类</label>
          <select name="category" class="select">
            ${GEAR_CATEGORIES.map((c) => `<option value="${c.id}" ${c.id === cat.id ? 'selected' : ''}>${c.icon} ${c.label}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>购买平台</label>
          <select name="platform" class="select">
            ${PLATFORMS.map((p) => `<option value="${esc(p)}" ${p === '手动添加' ? 'selected' : ''}>${esc(p)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-grid-2">
        <div class="field">
          <label>最低适温 (°C)</label>
          <input name="tempMin" type="number" class="input tabular" value="${cat.defaultRange[0]}" />
        </div>
        <div class="field">
          <label>最高适温 (°C)</label>
          <input name="tempMax" type="number" class="input tabular" value="${cat.defaultRange[1]}" />
        </div>
      </div>
      <div class="field">
        <label>功能标签（逗号隔开，如：防风, 反光, 缓震, 竞速）</label>
        <input name="tags" class="input" placeholder="如：防风, 反光" />
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-outline" data-close-modal>取消</button>
        <button type="submit" class="btn btn-primary">保存到衣柜</button>
      </div>
    </form>
  `);
}

function openCityPickerModal() {
  openModal(`
    <div class="modal-head">
      <h3 class="modal-title">切换跑步城市</h3>
      <button type="button" class="btn-close" data-close-modal>✕</button>
    </div>
    <form id="city-search-form" style="display:flex;gap:8px;margin-bottom:12px;">
      <input id="city-search-input" name="query" class="input" placeholder="搜索城市或区县（如：南京 栖霞）" style="flex:1;" />
      <button type="submit" class="btn btn-primary" style="flex:none;width:auto;padding:10px 14px;">搜索</button>
    </form>
    ${
      citySearchResults.length
        ? `<div style="margin-bottom:12px;">
            <div style="font-size:11.5px;color:var(--ink-muted);margin-bottom:6px;">搜索结果：</div>
            <div class="template-chips">
              ${citySearchResults
                .map(
                  (c, idx) =>
                    `<button type="button" class="template-chip" data-pick-search-city="${idx}">📍 ${esc(c.name)}</button>`
                )
                .join('')}
            </div>
          </div>`
        : ''
    }
    <div style="font-size:11.5px;color:var(--ink-muted);margin-bottom:6px;">常用地点：</div>
    <div class="template-chips">
      ${PRESET_CITIES.map(
        (c, idx) => `<button type="button" class="template-chip" data-pick-preset-city="${idx}">${esc(c.name)}</button>`
      ).join('')}
    </div>
  `);
}

function openInstallGuideModal() {
  const env = getPwaInstallEnv();
  let title = '📲 安装到手机桌面';
  let stepsHtml = '';

  if (env.isInApp) {
    title = '⚠️ 请先切出内置浏览器';
    stepsHtml = `
      <div class="light-card light-amber" style="margin-bottom:12px;">
        微信 / QQ / 抖音内置浏览器限制了添加桌面图标，请先用系统浏览器打开本页。
      </div>
      <ul class="step-list">
        <li><span class="step-bullet"></span><span>点击页面右上角 <strong>···</strong> 菜单，选择 <strong>「在默认浏览器打开」</strong>（安卓推荐 Edge / Chrome / 华为浏览器，iPhone 必选 Safari）。</span></li>
        <li><span class="step-bullet"></span><span>如果右上角没有跳转按钮，点下方「复制当前网址」，手动打开系统浏览器粘贴访问。</span></li>
      </ul>
    `;
  } else if (env.isInsecureLan) {
    title = '⚠️ 手机端需通过 HTTPS 安装';
    stepsHtml = `
      <div class="light-card light-amber" style="margin-bottom:12px;">
        当前使用的是局域网 <code>http://</code> 地址，手机浏览器出于安全策略禁止直接安装；请改用部署后的 <code>https://</code> 链接打开。
      </div>
      <ul class="step-list">
        <li><span class="step-bullet"></span><span>在电脑将 <code>bulv-run-pwa.zip</code> 拖入 Netlify Drop 获取永久 <code>https://</code> 网址。</span></li>
        <li><span class="step-bullet"></span><span>用手机系统浏览器打开该 <code>https://</code> 网址后，即可直接点「一键安装」或添加到主屏幕。</span></li>
      </ul>
    `;
  } else if (env.isIOS) {
    title = '🍎 iPhone 添加到主屏幕';
    stepsHtml = `
      <ul class="step-list">
        <li><span class="step-bullet"></span><span>确认当前是在苹果自带 <strong>Safari</strong> 浏览器中打开本页（非微信/Chrome）。</span></li>
        <li><span class="step-bullet"></span><span>点击底部工具栏正中间的 <strong>「分享」图标（方框加向上箭头）</strong>。</span></li>
        <li><span class="step-bullet"></span><span>向上滑动菜单，选择 <strong>「添加到主屏幕」</strong> → 点击右上角 <strong>「添加」</strong>。</span></li>
      </ul>
    `;
  } else if (env.isHuawei) {
    title = '📱 华为 / 鸿蒙手机安装指引';
    stepsHtml = `
      <ul class="step-list">
        <li><span class="step-bullet"></span><span>在华为浏览器 / Edge / Chrome 点菜单 <code>⋮</code> 或 <code>≡</code> → 选择 <strong>「添加到桌面」</strong> 或 <strong>「安装应用」</strong>。</span></li>
        <li><span class="step-bullet"></span><span>若点了添加但桌面没出现图标：打开手机 <strong>「设置 → 应用和服务 → 应用管理 → 当前浏览器 → 权限」</strong>，开启 <strong>「创建桌面快捷方式」</strong> 后重试。</span></li>
        <li><span class="step-bullet"></span><span>如果以前已装过旧版「步履跑步」，直接打开桌面旧图标 →「同步设置」→「强制刷新新版缓存」即可。</span></li>
      </ul>
    `;
  } else {
    title = '📲 添加到桌面 / 安装应用';
    stepsHtml = `
      <ul class="step-list">
        <li><span class="step-bullet"></span><span><strong>安卓手机（Edge / Chrome）</strong>：点右上角 <code>⋮</code> → 选择 <strong>「安装应用」</strong> 或 <strong>「添加到主屏幕」</strong>；如提示拦截，请在系统权限中允许浏览器创建桌面快捷方式。</span></li>
        <li><span class="step-bullet"></span><span><strong>电脑桌面（Edge / Chrome）</strong>：点击地址栏右侧的 <strong>「安装应用」图标</strong> 即可作为独立窗口安装。</span></li>
      </ul>
    `;
  }

  openModal(`
    <div class="modal-head">
      <h3 class="modal-title">${title}</h3>
      <button type="button" class="btn-close" data-close-modal>✕</button>
    </div>
    ${stepsHtml}
    <div class="btn-row" style="margin-top:14px;">
      <button type="button" class="btn btn-outline btn-full" data-action="copy-current-url">📋 复制当前网址</button>
      <button type="button" class="btn btn-primary btn-full" data-close-modal>我知道了</button>
    </div>
  `);
}

async function handleInstallPwa() {
  if (deferredInstallPrompt) {
    try {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (choice && choice.outcome === 'accepted') {
        installBannerDismissed = true;
        render();
        showToast('✓ 正在安装「步履跑步」到桌面...');
        return;
      }
      render();
      return;
    } catch {
      deferredInstallPrompt = null;
    }
  }
  openInstallGuideModal();
}

// ======================== RENDER & EVENTS ========================
function render() {
  renderTopbar();
  const main = document.getElementById('main-content');
  if (activeTab === 'today') main.innerHTML = renderToday();
  else if (activeTab === 'wardrobe') main.innerHTML = renderWardrobe();
  else if (activeTab === 'strength') main.innerHTML = renderStrength();
  else if (activeTab === 'plan') main.innerHTML = renderPlan();
  else if (activeTab === 'sync') main.innerHTML = renderSync();

  document.querySelectorAll('.tab-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === activeTab);
  });
  updateTimerUI(timer.getState());
}

async function handleFetchWeather(silent = false) {
  if (weatherLoading) return;
  weatherLoading = true;
  weatherError = '';
  if (!silent) render();
  try {
    const city = state.wardrobe.city || PRESET_CITIES[0];
    const forecast = await fetchWeatherForecast({
      lat: city.lat,
      lon: city.lon,
      cityName: city.name,
    });
    state.wardrobe.weather = forecast;
    weatherError = '';
    saveState();
    if (!silent) showToast(`🌤️ 已更新 ${city.name} 天气预报`);
  } catch (err) {
    weatherError = String(err?.message || '网络请求失败');
    if (!silent) showToast('天气获取失败：' + weatherError);
  } finally {
    weatherLoading = false;
    render();
  }
}

function handleGeolocate() {
  if (!('geolocation' in navigator)) {
    showToast('当前浏览器不支持 GPS 定位，可点击城市手动切换');
    return;
  }
  showToast('正在获取当前定位...');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      state.wardrobe.city = {
        name: '当前位置 (GPS)',
        lat: Number(pos.coords.latitude.toFixed(4)),
        lon: Number(pos.coords.longitude.toFixed(4)),
      };
      saveState();
      handleFetchWeather(false);
    },
    () => {
      showToast('未获定位权限，继续使用 ' + (state.wardrobe.city?.name || '南京·仙林'));
    },
    { enableHighAccuracy: false, timeout: 8000 }
  );
}

async function handleSyncIcu(silent = false) {
  const idInput = document.getElementById('icu-athlete-id');
  const keyInput = document.getElementById('icu-api-key');
  if (idInput) state.icu.athleteId = idInput.value.trim();
  if (keyInput) state.icu.apiKey = keyInput.value.trim();
  saveState();

  if (syncing) return;
  syncing = true;
  if (!silent) syncError = '';
  render();
  try {
    const result = await syncIntervalsData({
      athleteId: state.icu.athleteId,
      apiKey: state.icu.apiKey,
      daysBack: 45,
      daysAhead: 75,
      planStartDate: state.startDate,
    });
    state.icu.lastSync = result.syncedAt;
    state.icu.runs = result.runs;
    state.icu.wellness = result.wellness;
    state.icu.calendarOverrides = result.calendarOverrides || {};
    state.icu.calendarRange = result.calendarRange || null;
    syncError = '';

    // Auto-match synced Huawei runs onto daily checkins (grouping multiple runs same day)
    const runsByDate = {};
    for (const r of result.runs) {
      if (!runsByDate[r.date]) runsByDate[r.date] = [];
      runsByDate[r.date].push(r);
    }
    for (const [dateStr, list] of Object.entries(runsByDate)) {
      const totalKm = Number(list.reduce((s, x) => s + x.distanceKm, 0).toFixed(2));
      const totalMin = list.reduce((s, x) => s + x.durationMin, 0);
      const primary = list[0];
      const prev = state.checkins[dateStr] || {};
      state.checkins[dateStr] = {
        ...prev,
        completed: true,
        actualKm: totalKm,
        durationMin: totalMin,
        avgHr: primary.avgHr,
        paceText: primary.paceText,
        source: 'icu',
        notes: prev.notes || `华为手表同步：${primary.name}（${primary.cadenceSpm ? '步频 ' + primary.cadenceSpm + ' spm' : '自动同步'}）`,
        updatedAt: result.syncedAt,
      };
    }

    saveState();
    showToast(
      silent
        ? '☁️ 已自动同步最新云端课表与手表数据'
        : `同步成功：${result.eventCount} 天云端课表 · ${result.runs.length} 条跑步 · ${result.wellness.length} 天健康数据`
    );
  } catch (err) {
    if (!silent) {
      syncError = String(err?.message || err);
      showToast('同步失败，请查看错误提示');
    }
  } finally {
    syncing = false;
    render();
  }
}

// Global event delegation
document.addEventListener('click', (e) => {
  const target = e.target.closest('button, [data-select-date], [data-goto-date], [data-jump-week], [data-action]');
  if (!target) {
    if (e.target.id === 'modal-backdrop') closeModal();
    return;
  }

  // Tabs
  if (target.matches('.tab-item')) {
    activeTab = target.dataset.tab;
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  // Floating timer jump/toggle
  if (target.id === 'floating-timer-jump') {
    activeTab = 'strength';
    render();
    return;
  }
  if (target.id === 'floating-timer-toggle') {
    timer.togglePause();
    return;
  }

  // Modal close
  if (target.hasAttribute('data-close-modal')) {
    closeModal();
    return;
  }

  // Nutrition checklist toggle
  if (target.hasAttribute('data-toggle-nutrition')) {
    const itemId = target.dataset.toggleNutrition;
    if (!state.nutritionLogs[selectedDate]) state.nutritionLogs[selectedDate] = {};
    state.nutritionLogs[selectedDate][itemId] = !state.nutritionLogs[selectedDate][itemId];
    saveState();
    render();
    return;
  }

  // Date shifting / selecting
  if (target.hasAttribute('data-shift-day')) {
    selectedDate = addDays(selectedDate, Number(target.dataset.shiftDay));
    render();
    return;
  }
  if (target.hasAttribute('data-select-date')) {
    selectedDate = target.dataset.selectDate;
    render();
    return;
  }
  if (target.hasAttribute('data-goto-date')) {
    selectedDate = target.dataset.gotoDate;
    activeTab = 'today';
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  // Actions
  const action = target.dataset.action;
  if (action === 'go-strength') {
    activeTab = 'strength';
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }
  if (action === 'open-checkin') {
    openCheckinModal(selectedDate);
    return;
  }
  if (action === 'edit-day-plan') {
    openEditDayModal(selectedDate);
    return;
  }
  if (action === 'uncheck-day') {
    if (state.checkins[selectedDate]) {
      state.checkins[selectedDate].completed = false;
      saveState();
    }
    closeModal();
    render();
    showToast('已取消打卡');
    return;
  }
  if (action === 'reset-day-plan') {
    delete state.customDays[selectedDate];
    saveState();
    closeModal();
    render();
    showToast('已恢复默认课表');
    return;
  }
  if (action === 'reset-strength-day') {
    delete state.strengthLogs[selectedDate];
    saveState();
    render();
    showToast('已清空今日力量分组');
    return;
  }
  if (action === 'finish-strength-day') {
    const prev = state.checkins[selectedDate] || {};
    state.checkins[selectedDate] = {
      ...prev,
      completed: true,
      strengthCompleted: true,
      updatedAt: new Date().toISOString(),
    };
    saveState();
    showToast('✓ 已记入今日防伤力量打卡！');
    activeTab = 'today';
    render();
    return;
  }
  if (action === 'open-add-exercise') {
    openAddExerciseModal();
    return;
  }
  if (action === 'topbar-sync') {
    if (state.icu.apiKey) {
      handleSyncIcu(false);
    } else {
      activeTab = 'sync';
      render();
      document.getElementById('icu-athlete-id')?.focus();
      showToast('请先填写一次 Athlete ID 和 API Key 开启云端同步');
    }
    return;
  }
  if (action === 'sync-icu') {
    handleSyncIcu(false);
    return;
  }
  if (action === 'force-refresh-pwa') {
    (async () => {
      try {
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((r) => r.unregister()));
        }
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
      } finally {
        window.location.reload();
      }
    })();
    return;
  }
  if (action === 'install-pwa') {
    handleInstallPwa();
    return;
  }
  if (action === 'dismiss-install-banner') {
    installBannerDismissed = true;
    render();
    return;
  }
  if (action === 'copy-current-url') {
    const url = window.location.href;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => showToast('✓ 已复制网址，请粘贴到系统浏览器打开'))
        .catch(() => showToast(`请长按地址栏复制：${url}`));
    } else {
      showToast(`请长按地址栏复制：${url}`);
    }
    return;
  }
  if (action === 'save-settings') {
    const sd = document.getElementById('cfg-start-date')?.value;
    const rhr = Number(document.getElementById('cfg-rhr-base')?.value || 52);
    if (sd) state.startDate = sd;
    if (rhr >= 35 && rhr <= 90) state.rhrBaseline = rhr;
    saveState();
    render();
    showToast('基础设置已保存');
    return;
  }
  if (action === 'export-json') {
    const exportObj = { ...state, icu: { ...state.icu, apiKey: '' } }; // Never export API key in plain backup file
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bulv-run-backup-${getTodayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出备份（已自动剥离 API Key）');
    return;
  }
  if (action === 'import-json') {
    document.getElementById('import-file-input')?.click();
    return;
  }
  if (action === 'goto-wardrobe') {
    activeTab = 'wardrobe';
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!state.wardrobe.weather) handleFetchWeather(true);
    return;
  }
  if (action === 'refresh-weather') {
    handleFetchWeather(false);
    return;
  }
  if (action === 'geolocate-weather') {
    handleGeolocate();
    return;
  }
  if (action === 'open-city-picker') {
    openCityPickerModal();
    return;
  }
  if (action === 'trigger-bill-csv') {
    document.getElementById('bill-csv-input')?.click();
    return;
  }
  if (action === 'open-paste-import') {
    openPasteImportModal();
    return;
  }
  if (action === 'open-add-gear') {
    openAddGearModal('base_top');
    return;
  }
  if (action === 'fill-sample-orders') {
    const ta = document.getElementById('paste-order-textarea');
    if (ta) {
      ta.value = SAMPLE_ORDER_PASTE;
      showToast('已填入示例订单，点「智能提取装备」查看效果');
    }
    return;
  }
  if (action === 'confirm-import-candidates') {
    const chosen = pendingImportCandidates.filter((c) => c.selected);
    if (!chosen.length) {
      showToast('请至少勾选一件装备');
      return;
    }
    const existingKeys = new Set(
      state.wardrobe.items.map((it) => `${it.category}::${it.name.toLowerCase()}`)
    );
    let added = 0;
    for (const c of chosen) {
      const k = `${c.category}::${c.name.toLowerCase()}`;
      if (existingKeys.has(k)) continue;
      existingKeys.add(k);
      state.wardrobe.items.unshift({
        id: `gear-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: c.name,
        category: c.category,
        tempMin: c.tempMin,
        tempMax: c.tempMax,
        tags: c.tags || [],
        platform: c.platform || '导入',
        price: c.price ?? null,
        purchaseDate: c.purchaseDate || '',
        inLaundry: false,
      });
      added++;
    }
    pendingImportCandidates = [];
    saveState();
    closeModal();
    render();
    showToast(`✓ 已加入 ${added} 件装备到衣柜${chosen.length - added > 0 ? `（跳过 ${chosen.length - added} 件重复）` : ''}`);
    return;
  }
  if (action === 'clear-wardrobe') {
    state.wardrobe.items = [];
    saveState();
    render();
    showToast('已清空跑步衣柜');
    return;
  }

  // Wardrobe interactions
  if (target.hasAttribute('data-weather-slot')) {
    state.wardrobe.timeSlot = target.dataset.weatherSlot;
    saveState();
    render();
    return;
  }
  if (target.hasAttribute('data-wardrobe-filter')) {
    wardrobeCategoryFilter = target.dataset.wardrobeFilter;
    render();
    return;
  }
  if (target.hasAttribute('data-open-add-gear')) {
    openAddGearModal(target.dataset.openAddGear);
    return;
  }
  if (target.hasAttribute('data-toggle-laundry')) {
    const id = target.dataset.toggleLaundry;
    const item = state.wardrobe.items.find((x) => x.id === id);
    if (item) {
      item.inLaundry = !item.inLaundry;
      saveState();
      render();
      showToast(item.inLaundry ? `已标为清洗中：${item.name}` : `已恢复可用：${item.name}`);
    }
    return;
  }
  if (target.hasAttribute('data-delete-gear')) {
    const id = target.dataset.deleteGear;
    state.wardrobe.items = state.wardrobe.items.filter((x) => x.id !== id);
    saveState();
    render();
    showToast('已移除该装备');
    return;
  }
  if (target.hasAttribute('data-add-template')) {
    const idx = Number(target.dataset.addTemplate);
    const tpl = STARTER_GEAR_TEMPLATES[idx];
    if (tpl) {
      state.wardrobe.items.unshift({
        id: `gear-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...tpl,
        inLaundry: false,
      });
      saveState();
      closeModal();
      render();
      showToast(`✓ 已添加「${tpl.name}」`);
    }
    return;
  }
  if (target.hasAttribute('data-pick-preset-city')) {
    const city = PRESET_CITIES[Number(target.dataset.pickPresetCity)];
    if (city) {
      state.wardrobe.city = { ...city };
      saveState();
      closeModal();
      handleFetchWeather(false);
    }
    return;
  }
  if (target.hasAttribute('data-pick-search-city')) {
    const city = citySearchResults[Number(target.dataset.pickSearchCity)];
    if (city) {
      state.wardrobe.city = { ...city };
      citySearchResults = [];
      saveState();
      closeModal();
      handleFetchWeather(false);
    }
    return;
  }

  // Strength mode toggle
  if (target.hasAttribute('data-strength-mode')) {
    state.strengthMode = target.dataset.strengthMode;
    saveState();
    render();
    return;
  }

  // Strength set toggle -> auto-start rest countdown
  if (target.hasAttribute('data-toggle-set')) {
    const exId = target.dataset.toggleSet;
    const sIdx = Number(target.dataset.setIdx);
    const ex = getAllExercises().find((x) => x.id === exId);
    if (!ex) return;
    const checks = getExerciseChecks(selectedDate, ex);
    const nowDone = !checks[sIdx];
    checks[sIdx] = nowDone;
    getStrengthDayLog(selectedDate)[exId] = checks;
    timer.sound.tap();
    if (nowDone) {
      checkAllStrengthDone(selectedDate);
      const restSec = ex.restSeconds || state.strengthRestSec || 45;
      timer.start(restSec, { mode: 'rest', label: `${ex.name} 第${sIdx + 1}组完成 · 休息` });
    }
    saveState();
    render();
    return;
  }

  // Start timed work (e.g., Plank 45s)
  if (target.hasAttribute('data-start-work')) {
    const exId = target.dataset.startWork;
    const sec = Number(target.dataset.seconds || 45);
    const ex = getAllExercises().find((x) => x.id === exId);
    timer.start(sec, {
      mode: 'work',
      label: `${ex ? ex.name : '动作'} · 坚持住！`,
      meta: { exerciseId: exId },
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  // Delete custom exercise
  if (target.hasAttribute('data-delete-ex')) {
    const exId = target.dataset.deleteEx;
    state.customExercises = state.customExercises.filter((x) => x.id !== exId);
    saveState();
    render();
    showToast('已删除自定义动作');
    return;
  }

  // Timer controls
  if (target.hasAttribute('data-timer-action')) {
    const act = target.dataset.timerAction;
    if (act === 'toggle') {
      const ts = timer.getState();
      if (ts.remainingSeconds === 0) {
        timer.start(ts.totalSeconds, { mode: ts.mode, label: ts.label, meta: ts.meta });
      } else if (ts.running) {
        timer.pause();
      } else {
        timer.resume();
      }
    } else if (act === 'add15') {
      timer.addSeconds(15);
    } else if (act === 'reset') {
      timer.reset(state.strengthRestSec || 45);
    } else if (act === 'mute') {
      timer.setMuted(!timer.getState().muted);
    }
    return;
  }

  if (target.hasAttribute('data-timer-preset')) {
    const sec = Number(target.dataset.timerPreset);
    state.strengthRestSec = sec;
    saveState();
    timer.start(sec, { mode: 'rest', label: `组间休息 ${sec} 秒` });
    render();
    return;
  }

  if (target.hasAttribute('data-timer-plank')) {
    const sec = Number(target.dataset.timerPlank);
    timer.start(sec, { mode: 'work', label: `平板支撑 ${sec} 秒`, meta: { exerciseId: 'plank' } });
    return;
  }

  // Plan phase / accordion
  if (target.hasAttribute('data-phase')) {
    selectedPhase = target.dataset.phase;
    render();
    return;
  }
  if (target.hasAttribute('data-toggle-week')) {
    const wk = Number(target.dataset.toggleWeek);
    if (expandedWeeks.has(wk)) expandedWeeks.delete(wk);
    else expandedWeeks.add(wk);
    render();
    return;
  }
  if (target.hasAttribute('data-jump-week')) {
    const wk = Number(target.dataset.jumpWeek);
    selectedPhase = 'all';
    expandedWeeks.add(wk);
    render();
    document.getElementById(`week-card-${wk}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
});

// Live quick wellness inputs on Today tab
document.addEventListener('change', (e) => {
  const id = e.target.id;
  if (id === 'quick-rhr' || id === 'quick-sleep' || id === 'quick-pain') {
    const prev = state.checkins[selectedDate] || {};
    const val = e.target.value === '' ? null : Number(e.target.value);
    if (id === 'quick-rhr') prev.restingHr = val;
    if (id === 'quick-sleep') prev.sleepHours = val;
    if (id === 'quick-pain') prev.pain = val == null ? 0 : Math.min(10, Math.max(0, val));
    state.checkins[selectedDate] = prev;
    saveState();
    render();
    return;
  }

  if (id === 'import-file-input' && e.target.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));
        const keepKey = state.icu.apiKey;
        state = {
          ...defaultState(),
          ...imported,
          icu: { ...defaultState().icu, ...(imported.icu || {}), apiKey: imported.icu?.apiKey || keepKey },
        };
        saveState();
        render();
        showToast('备份已成功导入恢复');
      } catch {
        showToast('导入失败：JSON 文件格式无效');
      }
    };
    reader.readAsText(e.target.files[0]);
    return;
  }

  if (id === 'bill-csv-input' && e.target.files?.[0]) {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const result = parseBillCsvBuffer(reader.result, file.name);
        pendingImportSource = `${result.sourceLabel} · 扫描 ${result.totalRows} 条`;
        pendingImportCandidates = result.candidates;
        openCandidateReviewModal(pendingImportSource);
      } catch (err) {
        showToast(String(err?.message || 'CSV 解析失败'));
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsArrayBuffer(file);
    return;
  }

  if (e.target.hasAttribute('data-candidate-idx')) {
    const idx = Number(e.target.dataset.candidateIdx);
    if (pendingImportCandidates[idx]) {
      pendingImportCandidates[idx].selected = Boolean(e.target.checked);
    }
    return;
  }
  if (e.target.hasAttribute('data-candidate-cat')) {
    const idx = Number(e.target.dataset.candidateCat);
    if (pendingImportCandidates[idx]) {
      pendingImportCandidates[idx].category = e.target.value;
      const defRange = CATEGORY_MAP[e.target.value]?.defaultRange;
      if (defRange) {
        pendingImportCandidates[idx].tempMin = defRange[0];
        pendingImportCandidates[idx].tempMax = defRange[1];
      }
    }
  }
});

// Modal forms
document.addEventListener('submit', (e) => {
  if (e.target.id === 'checkin-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const prev = state.checkins[selectedDate] || {};
    const actualKmRaw = fd.get('actualKm');
    const durRaw = fd.get('durationMin');
    const hrRaw = fd.get('avgHr');
    const painRaw = fd.get('pain');
    state.checkins[selectedDate] = {
      ...prev,
      completed: true,
      actualKm: actualKmRaw !== '' ? Number(actualKmRaw) : prev.actualKm ?? null,
      durationMin: durRaw !== '' ? Number(durRaw) : prev.durationMin ?? null,
      avgHr: hrRaw !== '' ? Number(hrRaw) : prev.avgHr ?? null,
      paceText: String(fd.get('paceText') || '').trim(),
      rpe: Number(fd.get('rpe') || 2),
      pain: painRaw !== '' ? Math.min(10, Math.max(0, Number(painRaw))) : 0,
      notes: String(fd.get('notes') || '').trim(),
      source: prev.source === 'icu' ? 'icu' : 'manual',
      updatedAt: new Date().toISOString(),
    };
    saveState();
    closeModal();
    render();
    showToast('✓ 今日打卡已保存！');
    return;
  }

  if (e.target.id === 'edit-day-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    state.customDays[selectedDate] = {
      title: String(fd.get('title') || '').trim(),
      type: String(fd.get('type') || 'run'),
      distanceKm: Number(fd.get('distanceKm') || 0),
      hrZone: String(fd.get('hrZone') || '').trim(),
      paceRef: String(fd.get('paceRef') || '').trim(),
      note: String(fd.get('note') || '').trim(),
    };
    saveState();
    closeModal();
    render();
    showToast('课表已更新');
    return;
  }

  if (e.target.id === 'add-ex-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const mode = String(fd.get('mode') || 'reps');
    const repsText = String(fd.get('repsText') || '15 次').trim();
    const parsedSec = parseInt(repsText, 10);
    const sets = Math.max(1, Math.min(8, Number(fd.get('sets') || 3)));
    state.customExercises.push({
      id: `custom-${Date.now()}`,
      name: String(fd.get('name') || '').trim(),
      target: String(fd.get('target') || '自定义强化').trim(),
      sets,
      lightSets: Math.max(1, sets - 1),
      repsText: mode === 'timed' && !repsText.includes('秒') ? `${parsedSec || 45} 秒` : repsText,
      mode,
      workSeconds: mode === 'timed' ? parsedSec || 45 : 0,
      restSeconds: Math.max(15, Number(fd.get('restSeconds') || 45)),
      cue: String(fd.get('cue') || '保持动作标准与呼吸均匀。').trim(),
    });
    saveState();
    closeModal();
    render();
    showToast('已添加自定义动作');
    return;
  }

  if (e.target.id === 'paste-import-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const platform = String(fd.get('platform') || '自动识别');
    const rawText = String(fd.get('orderText') || '');
    const result = parseOrderText(rawText, platform);
    pendingImportSource = `${platform === '自动识别' ? '文本智能识别' : platform} · ${result.totalLines} 行`;
    pendingImportCandidates = result.candidates;
    openCandidateReviewModal(pendingImportSource);
    return;
  }

  if (e.target.id === 'add-gear-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = String(fd.get('name') || '').trim();
    const category = String(fd.get('category') || 'base_top');
    const platform = String(fd.get('platform') || '手动添加');
    const tempMin = Number(fd.get('tempMin') ?? 10);
    const tempMax = Number(fd.get('tempMax') ?? 25);
    const tags = String(fd.get('tags') || '')
      .split(/[,，\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    state.wardrobe.items.unshift({
      id: `gear-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      category,
      platform,
      tempMin: Math.min(tempMin, tempMax),
      tempMax: Math.max(tempMin, tempMax),
      tags,
      inLaundry: false,
    });
    saveState();
    closeModal();
    render();
    showToast(`✓ 已添加「${name}」`);
    return;
  }

  if (e.target.id === 'city-search-form') {
    e.preventDefault();
    const q = String(new FormData(e.target).get('query') || '').trim();
    if (!q) return;
    (async () => {
      try {
        citySearchResults = await searchCities(q);
        if (!citySearchResults.length) showToast('未找到匹配城市，请换个关键词');
        openCityPickerModal();
      } catch {
        showToast('搜索失败，请直接点选常用城市');
      }
    })();
  }
});

// Register PWA Service Worker with auto-reload on new version
if ('serviceWorker' in navigator) {
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => {});
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  render();
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  installBannerDismissed = true;
  render();
  showToast('✓ 「步履跑步」已安装到桌面！');
});

// Initial render + startup/foreground auto-sync
render();
if (state.icu.apiKey) {
  handleSyncIcu(true);
}
const weatherStale =
  !state.wardrobe.weather?.fetchedAt ||
  Date.now() - new Date(state.wardrobe.weather.fetchedAt).getTime() > 1800000;
if (weatherStale) {
  handleFetchWeather(true);
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && state.icu.apiKey) {
    const stale = !state.icu.lastSync || Date.now() - new Date(state.icu.lastSync).getTime() > 180000;
    if (stale) handleSyncIcu(true);
  }
});
