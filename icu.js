// Intervals.icu API v1 client (supports local /api/icu proxy automatically + direct CORS fallback)

import { addDays, getTodayStr } from './data.js';

let cachedProxyAvailable = null;

async function hasLocalProxy() {
  if (cachedProxyAvailable !== null) return cachedProxyAvailable;
  try {
    const res = await fetch('./api/ping', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      cachedProxyAvailable = Boolean(data && data.proxy);
      return cachedProxyAvailable;
    }
  } catch {
    // Static hosting (e.g., Netlify / Qoder Sites / GitHub Pages)
  }
  cachedProxyAvailable = false;
  return false;
}

async function icuFetch(path, { apiKey }) {
  const authHeader = 'Basic ' + btoa(`API_KEY:${apiKey.trim()}`);
  const useProxy = await hasLocalProxy();
  const urls = useProxy
    ? [`./api/icu${path}`, `https://intervals.icu/api/v1${path}`]
    : [`https://intervals.icu/api/v1${path}`];

  let lastErr = null;
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: authHeader,
          Accept: 'application/json',
        },
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        if (res.status === 401) {
          throw new Error('认证失败（401）：请检查 Athlete ID 和 API Key 是否正确。');
        }
        throw new Error(`Intervals.icu 请求失败 (${res.status}) ${text.slice(0, 120)}`);
      }
      return await res.json();
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('无法连接 Intervals.icu，请检查网络或代理设置。');
}

export function formatPace(distanceMeters, movingSeconds) {
  if (!distanceMeters || !movingSeconds || distanceMeters < 50) return '--';
  const secPerKm = movingSeconds / (distanceMeters / 1000);
  const mins = Math.floor(secPerKm / 60);
  const secs = Math.round(secPerKm % 60);
  if (secs === 60) return `${mins + 1}:00 /km`;
  return `${mins}:${String(secs).padStart(2, '0')} /km`;
}

function formatStepText(rawLine, sport = 'Run') {
  let s = rawLine.replace(/^-\s*/, '').trim();
  const isRide = sport === 'Ride' || sport === 'VirtualRide';
  s = s.replace(/(\d+)mtr\b/gi, (_, n) => {
    const m = Number(n);
    return m >= 1000 && m % 100 === 0 ? `${(m / 1000).toFixed(1).replace(/\.0$/, '')}km` : `${m}m`;
  });
  if (isRide) {
    s = s.replace(/\bZ1\s*HR\b/gi, 'Z1 骑行心率 (≤141 bpm)');
    s = s.replace(/\bZ2\s*HR\b/gi, 'Z2 骑行心率 (142~156 bpm)');
    s = s.replace(/\bZ3\s*HR\b/gi, 'Z3 骑行心率 (157~171 bpm)');
    s = s.replace(/\bZ4\s*HR\b/gi, 'Z4 骑行心率 (172~184 bpm)');
    s = s.replace(/\bZ5\s*HR\b/gi, 'Z5 骑行心率 (≥185 bpm)');
  } else {
    s = s.replace(/\bZ1\s*HR\b/gi, 'Z1 跑步心率 (≤146 bpm)');
    s = s.replace(/\bZ2\s*HR\b/gi, 'Z2 跑步心率 (147~163 bpm)');
    s = s.replace(/\bZ3\s*HR\b/gi, 'Z3 跑步心率 (164~178 bpm)');
    s = s.replace(/\bZ4\s*HR\b/gi, 'Z4 跑步心率 (179~191 bpm)');
    s = s.replace(/\bZ5\s*HR\b/gi, 'Z5 跑步心率 (192~210 bpm)');
  }
  return s;
}

function parseWorkoutDescription(desc, sport = 'Run') {
  if (!desc) return [];
  const lines = desc.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const steps = [];
  let section = '';
  const sectionLabels = {
    warmup: '热身',
    'warm up': '热身',
    'main set': '主段',
    main: '主段',
    cooldown: '冷身',
    'cool down': '冷身',
  };

  for (const line of lines) {
    if (!line.startsWith('-')) {
      const lower = line.toLowerCase();
      if (sectionLabels[lower]) {
        section = sectionLabels[lower];
      } else {
        const repMatch = line.match(/^(.+?)\s+(\d+)x$/i);
        if (repMatch) {
          const base = repMatch[1].trim();
          const label = /stride/i.test(base) ? '跑姿加速' : /interval/i.test(base) ? '间歇' : base;
          section = `${label} ${repMatch[2]}组`;
        } else {
          section = line;
        }
      }
      continue;
    }
    const formatted = formatStepText(line, sport);
    steps.push(section ? `${section}：${formatted}` : formatted);
  }
  return steps;
}

function inferHrZoneLabel(desc) {
  if (!desc) return 'Z2 · 147~163 bpm';
  if (/Z5\s*HR|192-210|4:15|4:20|4:25/i.test(desc)) return 'I · 192~205 bpm';
  if (/Z4\s*HR|179-191|4:45|4:50|4:55/i.test(desc)) return 'T · 179~191 bpm';
  if (/5:05|5:08|5:10|HMP/i.test(desc)) return 'HMP · 174~185 bpm';
  if (/Z3\s*HR|164-178|5:20/i.test(desc)) return 'M · 164~178 bpm';
  if (/Z2\s*HR|147-163/i.test(desc)) return 'Z2 · 147~163 bpm';
  return '按云端课表执行';
}

function parseCalendarEvents(rawEvents) {
  const byDate = {};
  const list = Array.isArray(rawEvents) ? rawEvents : [];

  for (const ev of list) {
    if (!ev || !ev.start_date_local) continue;
    const date = String(ev.start_date_local).slice(0, 10);
    const cat = String(ev.category || '').toUpperCase();
    const desc = String(ev.description || '').trim();
    const name = String(ev.name || '').trim();

    if (cat === 'WORKOUT') {
      const sport = String(ev.type || 'Run');
      const isRun = sport === 'Run' || sport === 'VirtualRun';
      const distMeters = Number(ev.distance || ev.distance_target || 0);
      const distanceKm = distMeters > 0 ? Number((distMeters / 1000).toFixed(1)) : 0;
      const steps = parseWorkoutDescription(desc, sport);
      const durMin = ev.moving_time ? Math.round(ev.moving_time / 60) : null;
      const item = {
        icuEventId: ev.id,
        date,
        category: cat,
        type: isRun ? 'run' : 'strength',
        title: name || (isRun ? '云端跑步课表' : '云端训练'),
        distanceKm,
        hrZone: isRun ? inferHrZoneLabel(desc) : sport === 'Ride' ? '🚴 公路车 Z2 · 142~156 bpm' : '云端训练课表',
        paceRef: durMin ? `预计约 ${durMin} 分钟` : '按心率控制节奏',
        steps: steps.length ? steps : desc ? [desc] : [],
        note: `已从 Intervals.icu 云端日历同步${ev.icu_training_load ? `（预计负荷 ${ev.icu_training_load}）` : ''}。`,
        syncedFromIcu: true,
      };
      // Workout takes priority over a NOTE on the same date
      if (byDate[date] && byDate[date].category === 'NOTE') {
        item.note = `${byDate[date].title}：${byDate[date].rawDesc || ''} ${item.note}`.trim();
      }
      byDate[date] = item;
    } else if (cat === 'NOTE') {
      const isStrength = /力量|防伤|核心|提踵|臀桥/.test(`${name} ${desc}`);
      const steps = desc
        ? desc
            .split(/[\/；;\n]/)
            .map((x) => x.trim())
            .filter(Boolean)
        : [];
      const item = {
        icuEventId: ev.id,
        date,
        category: cat,
        type: isStrength ? 'strength' : 'rest',
        title: name || '训练备忘',
        distanceKm: 0,
        hrZone: isStrength ? '防伤力量 · 云端同步' : '恢复备忘',
        paceRef: isStrength ? '约 15~20 分钟' : '云端提醒',
        steps,
        note: '已从 Intervals.icu 云端日历同步。',
        rawDesc: desc,
        syncedFromIcu: true,
      };
      if (!byDate[date]) {
        byDate[date] = item;
      } else if (byDate[date].category === 'WORKOUT') {
        byDate[date].note = `${name}：${desc}`;
      }
    }
  }

  return byDate;
}

export async function syncIntervalsData({ athleteId, apiKey, daysBack = 30, daysAhead = 35 }) {
  const id = (athleteId || '').trim() || '0';
  const key = (apiKey || '').trim();
  if (!key) {
    throw new Error('请先填写 Intervals.icu 的 API Key');
  }

  const today = getTodayStr();
  const oldestAct = addDays(today, -daysBack);
  const oldestWell = addDays(today, -14);
  const oldestEvt = addDays(today, -7);
  const newestEvt = addDays(today, daysAhead);

  const [rawActivities, rawWellness, rawEvents] = await Promise.all([
    icuFetch(`/athlete/${encodeURIComponent(id)}/activities?oldest=${oldestAct}&newest=${today}`, { apiKey: key }),
    icuFetch(`/athlete/${encodeURIComponent(id)}/wellness?oldest=${oldestWell}&newest=${today}`, { apiKey: key }),
    icuFetch(`/athlete/${encodeURIComponent(id)}/events?oldest=${oldestEvt}&newest=${newestEvt}`, { apiKey: key }),
  ]);

  const runs = (Array.isArray(rawActivities) ? rawActivities : [])
    .filter((a) => a && (a.type === 'Run' || a.type === 'VirtualRun'))
    .map((a) => {
      const dateStr = (a.start_date_local || '').slice(0, 10);
      const distM = Number(a.distance || 0);
      const moveS = Number(a.moving_time || a.elapsed_time || 0);
      const rawCad = Number(a.average_cadence || 0);
      const cadenceSpm = rawCad > 0 ? Math.round(rawCad < 120 ? rawCad * 2 : rawCad) : null;
      return {
        id: a.id,
        date: dateStr,
        startTime: a.start_date_local || '',
        name: a.name || '跑步',
        distanceKm: Number((distM / 1000).toFixed(2)),
        movingSeconds: moveS,
        durationMin: Math.round(moveS / 60),
        paceText: formatPace(distM, moveS),
        avgHr: a.average_heartrate ? Math.round(a.average_heartrate) : null,
        maxHr: a.max_heartrate ? Math.round(a.max_heartrate) : null,
        cadenceSpm,
        elevationM: a.total_elevation_gain ? Math.round(a.total_elevation_gain) : 0,
        load: a.icu_training_load ? Math.round(a.icu_training_load) : null,
      };
    })
    .sort((a, b) => (b.startTime || '').localeCompare(a.startTime || ''));

  const wellness = (Array.isArray(rawWellness) ? rawWellness : [])
    .map((w) => ({
      date: w.id || '',
      restingHr: w.restingHR ?? w.resting_hr ?? null,
      sleepHours: w.sleepSecs ? Number((w.sleepSecs / 3600).toFixed(1)) : null,
      sleepScore: w.sleepScore ?? null,
      vo2max: w.vo2max ?? null,
      steps: w.steps ?? null,
      ctl: w.ctl != null ? Number(w.ctl.toFixed(1)) : null,
      atl: w.atl != null ? Number(w.atl.toFixed(1)) : null,
    }))
    .filter((w) => w.date)
    .sort((a, b) => b.date.localeCompare(a.date));

  const calendarOverrides = parseCalendarEvents(rawEvents);

  return {
    syncedAt: new Date().toISOString(),
    runs,
    wellness,
    calendarOverrides,
    calendarRange: { oldest: oldestEvt, newest: newestEvt },
    eventCount: Object.keys(calendarOverrides).length,
  };
}
