export const PRESET_CITIES = [
  { name: '南京·仙林', lat: 32.1045, lon: 118.9328 },
  { name: '南京·市区', lat: 32.0603, lon: 118.7969 },
  { name: '上海', lat: 31.2304, lon: 121.4737 },
  { name: '北京', lat: 39.9042, lon: 116.4074 },
  { name: '杭州', lat: 30.2741, lon: 120.1551 },
  { name: '苏州', lat: 31.2989, lon: 120.5853 },
  { name: '广州', lat: 23.1291, lon: 113.2644 },
  { name: '深圳', lat: 22.5431, lon: 114.0579 },
  { name: '成都', lat: 30.5728, lon: 104.0668 },
  { name: '武汉', lat: 30.5928, lon: 114.3055 },
];

export const GEAR_CATEGORIES = [
  { id: 'base_top', label: '上装内层', icon: '👕', defaultRange: [12, 26] },
  { id: 'outer_top', label: '防风/保暖外套', icon: '🧥', defaultRange: [0, 15] },
  { id: 'bottom', label: '下装裤装', icon: '🩳', defaultRange: [10, 32] },
  { id: 'shoes', label: '跑鞋', icon: '👟', defaultRange: [-10, 40] },
  { id: 'socks', label: '运动袜', icon: '🧦', defaultRange: [-10, 40] },
  { id: 'accessory', label: '防寒/防晒配件', icon: '🧤', defaultRange: [-10, 40] },
];

export const CATEGORY_MAP = Object.fromEntries(GEAR_CATEGORIES.map((c) => [c.id, c]));

export const PLATFORMS = ['淘宝', '京东', '拼多多', '得物', '抖音商城', '支付宝账单', '微信账单', '手动添加'];

export const STARTER_GEAR_TEMPLATES = [
  { name: '透气速干跑步背心', category: 'base_top', tempMin: 20, tempMax: 38, tags: ['透气', '速干'], platform: '常用模板' },
  { name: '速干短袖跑步T恤', category: 'base_top', tempMin: 15, tempMax: 30, tags: ['透气', '速干'], platform: '常用模板' },
  { name: '贴身速干长袖/打底衣', category: 'base_top', tempMin: 7, tempMax: 17, tags: ['速干', '排汗'], platform: '常用模板' },
  { name: '轻量加绒保暖长袖', category: 'base_top', tempMin: -4, tempMax: 10, tags: ['加绒', '保暖'], platform: '常用模板' },
  { name: '超轻防风防泼水皮肤衣', category: 'outer_top', tempMin: 6, tempMax: 17, tags: ['防风', '防泼水', '反光'], platform: '常用模板' },
  { name: '跑步三分/五分速干短裤', category: 'bottom', tempMin: 13, tempMax: 38, tags: ['透气', '速干'], platform: '常用模板' },
  { name: '春秋薄款跑步长裤/紧身裤', category: 'bottom', tempMin: 5, tempMax: 16, tags: ['防风', '弹性'], platform: '常用模板' },
  { name: '冬季加绒防风跑步长裤', category: 'bottom', tempMin: -6, tempMax: 9, tags: ['加绒', '保暖', '防风'], platform: '常用模板' },
  { name: '日常缓震慢跑鞋', category: 'shoes', tempMin: -10, tempMax: 40, tags: ['缓震', '日常'], platform: '常用模板' },
  { name: '竞速碳板跑鞋', category: 'shoes', tempMin: -10, tempMax: 40, tags: ['竞速'], platform: '常用模板' },
  { name: '专业毛巾底跑步袜', category: 'socks', tempMin: -10, tempMax: 40, tags: ['防磨', '缓冲'], platform: '常用模板' },
  { name: '保暖防风跑步手套', category: 'accessory', tempMin: -10, tempMax: 9, tags: ['保暖', '手套', '防风'], platform: '常用模板' },
  { name: '空顶防晒跑步帽', category: 'accessory', tempMin: 14, tempMax: 40, tags: ['防晒', '遮阳帽', '透气'], platform: '常用模板' },
];

export const SAMPLE_ORDER_PASTE = `【淘宝】特步两千公里3代男女跑步鞋轻便减震耐磨日常慢跑鞋 实付款¥269.00 已签收
【京东自营】迪卡侬跑步长袖男速干衣秋冬保暖打底运动T恤KIPRUN ¥99.90 完成
【拼多多】迈克达威运动短裤男三分跑步速干透气健身五分裤 ¥49.00 交易成功
【得物】画跑防风皮肤衣男超轻透气夜跑反光防泼水风壳外套 ¥189.00
【淘宝】悍将跑步袜男毛巾底加厚防磨长短筒运动袜 3双装 ¥39.90
【京东】美团外卖 麦当劳双人套餐 ¥58.00
【淘宝】跑步冬季保暖触屏手套防风抓绒夜跑手套 ¥29.00`;

export function wmoToInfo(code, isDay = 1) {
  const c = Number(code ?? 0);
  if (c === 0) return { label: isDay ? '晴朗' : '晴夜', emoji: isDay ? '☀️' : '🌙', rainy: false, snowy: false };
  if (c === 1 || c === 2) return { label: isDay ? '少云' : '晴间多云', emoji: isDay ? '🌤️' : '🌙', rainy: false, snowy: false };
  if (c === 3) return { label: '阴天', emoji: '☁️', rainy: false, snowy: false };
  if (c === 45 || c === 48) return { label: '有雾', emoji: '🌫️', rainy: false, snowy: false };
  if (c >= 51 && c <= 57) return { label: '毛毛雨', emoji: '🌦️', rainy: true, snowy: false };
  if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return { label: '有雨', emoji: '🌧️', rainy: true, snowy: false };
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { label: '降雪', emoji: '🌨️', rainy: true, snowy: true };
  if (c >= 95) return { label: '雷雨', emoji: '⛈️', rainy: true, snowy: false };
  return { label: '多云', emoji: '⛅', rainy: false, snowy: false };
}

function getLocalClockStrings() {
  const now = new Date();
  const fmt = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  return { todayStr: fmt(now), tomorrowStr: fmt(tomorrow), nowHour: now.getHours() };
}

function pickHourlyIndex(times, targetDateStr, targetHour) {
  const prefix = `${targetDateStr}T${String(targetHour).padStart(2, '0')}:`;
  const exact = times.findIndex((t) => t.startsWith(prefix));
  if (exact >= 0) return exact;
  return times.findIndex((t) => t.startsWith(targetDateStr));
}

function buildSlotFromHourly(hourly, idx, label, isNightHint) {
  if (!hourly || idx < 0 || idx >= (hourly.time?.length || 0)) return null;
  const code = hourly.weather_code?.[idx] ?? 0;
  const isDay = isNightHint ? 0 : (hourly.is_day?.[idx] ?? 1);
  const info = wmoToInfo(code, isDay);
  const precipProb = Math.round(hourly.precipitation_probability?.[idx] ?? 0);
  const precipMm = Number(hourly.precipitation?.[idx] ?? 0);
  return {
    label,
    timeStr: hourly.time[idx],
    temp: Math.round(hourly.temperature_2m[idx]),
    apparentTemp: Math.round(hourly.apparent_temperature[idx]),
    humidity: Math.round(hourly.relative_humidity_2m?.[idx] ?? 55),
    windSpeed: Math.round(hourly.wind_speed_10m?.[idx] ?? 8),
    precipProb,
    precipMm: Number(precipMm.toFixed(1)),
    uvIndex: Number((hourly.uv_index?.[idx] ?? 0).toFixed(1)),
    weatherCode: code,
    weatherLabel: info.label,
    emoji: info.emoji,
    rainy: info.rainy || precipMm >= 0.3 || precipProb >= 55,
    snowy: info.snowy,
    isDay: Boolean(isDay),
    isNight: isNightHint || !isDay,
  };
}

function wttrCodeToEmoji(code, isNight) {
  const c = Number(code || 113);
  if (c === 113) return isNight ? '🌙' : '☀️';
  if (c === 116) return isNight ? '🌙' : '⛅';
  if (c === 119 || c === 122) return '☁️';
  if (c === 143 || c === 248 || c === 260) return '🌫️';
  if ([176, 263, 266, 293, 296, 353].includes(c)) return '🌦️';
  if ([179, 227, 230, 323, 326, 329, 332, 335, 338, 368, 371].includes(c)) return '🌨️';
  if ([200, 386, 389, 392, 395].includes(c)) return '⛈️';
  if (c >= 299) return '🌧️';
  return isNight ? '🌙' : '🌤️';
}

function parseWttrSlot(h, label, isNight) {
  if (!h) return null;
  const code = Number(h.weatherCode || 113);
  const precipProb = Math.round(Number(h.chanceofrain || 0));
  const precipMm = Number(h.precipMM || 0);
  const rainy = code >= 176 || precipMm >= 0.3 || precipProb >= 55;
  const labelTxt = h['lang_zh-cn']?.[0]?.value || h.weatherDesc?.[0]?.value || (rainy ? '有雨' : '多云');
  return {
    label,
    timeStr: h.time || '',
    temp: Math.round(Number(h.tempC ?? h.temp_C ?? 14)),
    apparentTemp: Math.round(Number(h.FeelsLikeC ?? h.tempC ?? 13)),
    humidity: Math.round(Number(h.humidity ?? 55)),
    windSpeed: Math.round(Number(h.windspeedKmph ?? 10)),
    precipProb,
    precipMm: Number(precipMm.toFixed(1)),
    uvIndex: Number(h.uvIndex || 0),
    weatherCode: code,
    weatherLabel: labelTxt,
    emoji: wttrCodeToEmoji(code, isNight),
    rainy,
    snowy: [179, 227, 230, 323, 326, 329, 332, 335, 338].includes(code),
    isDay: !isNight,
    isNight,
  };
}

async function fetchWttrForecast({ lat, lon, cityName }) {
  const res = await fetch(`https://wttr.in/${encodeURIComponent(`${lat},${lon}`)}?format=j1&lang=zh-cn`, {
    signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined,
  });
  if (!res.ok) throw new Error(`wttr 天气服务错误 (${res.status})`);
  const data = await res.json();
  const cur = data.current_condition?.[0];
  const todayWeather = data.weather?.[0];
  const tomorrowWeather = data.weather?.[1] || todayWeather;
  if (!cur || !todayWeather) throw new Error('天气数据格式异常');

  const nowHour = new Date().getHours();
  const isNightNow = nowHour < 6 || nowHour >= 18;
  const curSlot = parseWttrSlot(cur, '当前实况', isNightNow);
  curSlot.precipProb = Math.round(Number(todayWeather.hourly?.[Math.min(7, Math.floor(nowHour / 3))]?.chanceofrain || 0));

  const nightWeather = nowHour >= 22 ? tomorrowWeather : todayWeather;
  const nightHourObj = (nightWeather.hourly || []).find((x) => x.time === '2100') || nightWeather.hourly?.[6] || cur;
  const tonightSlot = parseWttrSlot(nightHourObj, nowHour >= 22 ? '明晚夜跑 (21:00)' : '今晚夜跑 (21:00)', true);

  const morningWeather = nowHour < 8 ? todayWeather : tomorrowWeather;
  const morningHourObj = (morningWeather.hourly || []).find((x) => x.time === '600') || morningWeather.hourly?.[2] || cur;
  const morningSlot = parseWttrSlot(morningHourObj, nowHour < 8 ? '今早晨跑 (06:00)' : '明早晨跑 (06:00)', false);

  return {
    cityName: cityName || '当前位置',
    lat,
    lon,
    fetchedAt: new Date().toISOString(),
    source: 'wttr.in',
    slots: {
      now: curSlot,
      tonight: tonightSlot,
      morning: morningSlot,
    },
  };
}

export async function fetchWeatherForecast({ lat, lon, cityName }) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m` +
    `&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,uv_index,is_day` +
    `&timezone=Asia%2FShanghai&forecast_days=2`;

  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout ? AbortSignal.timeout(5500) : undefined,
    });
    if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
    const data = await res.json();

    const cur = data.current || {};
    const hourly = data.hourly || {};
    const times = hourly.time || [];
    const { todayStr, tomorrowStr, nowHour } = getLocalClockStrings();

    const curIsDay = cur.is_day ?? (nowHour >= 6 && nowHour < 18 ? 1 : 0);
    const curInfo = wmoToInfo(cur.weather_code, curIsDay);
    const curHourIdx = Math.max(0, pickHourlyIndex(times, todayStr, nowHour));
    const curProb = Math.round(hourly.precipitation_probability?.[curHourIdx] ?? 0);
    const curUv = Number((hourly.uv_index?.[curHourIdx] ?? 0).toFixed(1));
    const curPrecip = Number((cur.precipitation ?? 0).toFixed(1));

    const nowSlot = {
      label: '当前实况',
      timeStr: cur.time || times[curHourIdx] || '',
      temp: Math.round(cur.temperature_2m ?? hourly.temperature_2m?.[curHourIdx] ?? 15),
      apparentTemp: Math.round(cur.apparent_temperature ?? hourly.apparent_temperature?.[curHourIdx] ?? 15),
      humidity: Math.round(cur.relative_humidity_2m ?? hourly.relative_humidity_2m?.[curHourIdx] ?? 55),
      windSpeed: Math.round(cur.wind_speed_10m ?? hourly.wind_speed_10m?.[curHourIdx] ?? 8),
      precipProb: curProb,
      precipMm: curPrecip,
      uvIndex: curUv,
      weatherCode: codeOrZero(cur.weather_code),
      weatherLabel: curInfo.label,
      emoji: curInfo.emoji,
      rainy: curInfo.rainy || curPrecip >= 0.3 || curProb >= 55,
      snowy: curInfo.snowy,
      isDay: Boolean(curIsDay),
      isNight: !curIsDay,
    };

    const nightDate = nowHour >= 22 ? tomorrowStr : todayStr;
    const tonightIdx = pickHourlyIndex(times, nightDate, 20);
    const tonightSlot =
      buildSlotFromHourly(hourly, tonightIdx, nowHour >= 22 ? '明晚夜跑 (20:00)' : '今晚夜跑 (20:00)', true) || nowSlot;

    const morningDate = nowHour < 8 ? todayStr : tomorrowStr;
    const morningIdx = pickHourlyIndex(times, morningDate, 7);
    const morningSlot =
      buildSlotFromHourly(hourly, morningIdx, nowHour < 8 ? '今早晨跑 (07:00)' : '明早晨跑 (07:00)', false) || nowSlot;

    return {
      cityName: cityName || '当前位置',
      lat,
      lon,
      fetchedAt: new Date().toISOString(),
      source: 'open-meteo',
      slots: { now: nowSlot, tonight: tonightSlot, morning: morningSlot },
    };
  } catch {
    return await fetchWttrForecast({ lat, lon, cityName });
  }
}

function codeOrZero(v) {
  return v == null ? 0 : v;
}

export async function searchCities(query) {
  const q = String(query || '').trim();
  if (!q) return [];
  const localMatches = PRESET_CITIES.filter((c) => c.name.includes(q));
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=zh&format=json`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout ? AbortSignal.timeout(4500) : undefined,
    });
    if (!res.ok) throw new Error('geocoding failed');
    const data = await res.json();
    const remote = (data.results || []).map((r) => ({
      name: [r.name, r.admin1].filter(Boolean).join('·'),
      lat: Number(r.latitude.toFixed(4)),
      lon: Number(r.longitude.toFixed(4)),
    }));
    return remote.length ? remote : localMatches;
  } catch {
    try {
      const res = await fetch(`https://wttr.in/${encodeURIComponent(q)}?format=j1&lang=zh-cn`);
      if (res.ok) {
        const d = await res.json();
        const area = d.nearest_area?.[0];
        if (area?.latitude && area?.longitude) {
          const areaName = area.areaName?.[0]?.value || q;
          return [...localMatches, { name: areaName, lat: Number(area.latitude), lon: Number(area.longitude) }];
        }
      }
    } catch {
      // ignore
    }
    return localMatches;
  }
}

// ======================== PURCHASE RECORD PARSER & CLASSIFIER ========================

const EXCLUDE_KEYWORDS = [
  '外卖', '美团', '饿了么', '奶茶', '咖啡', '瑞幸', '星巴克', '肯德基', '麦当劳', '火锅', '餐饮', '零食', '牛奶',
  '矿泉水', '蔬菜', '水果', '鸡蛋', '超市', '便利店', '地铁', '公交', '打车', '滴滴', '高铁', '火车票', '机票',
  '话费', '流量', '电费', '水费', '燃气', '物业', '房租', '停车', '加油', '充电宝', '数据线', '充电器', '手机壳',
  '钢化膜', '耳机', '键盘', '鼠标', '路由器', '猫粮', '狗粮', '纸巾', '抽纸', '洗发水', '沐浴露', '牙膏', '洗衣液',
  '电影票', '会员', 'VIP', '游戏', '点券', '医院', '挂号', '药品', '西装', '皮鞋', '高跟鞋', '牛仔裤', '连衣裙',
  '床单', '被套', '枕头', '锅', '碗', '收纳箱',
];

const BRAND_HINTS = [
  '特步', '安踏', '李宁', '鸿星尔克', '361', '匹克', '中乔', '必迈', '马孔多', '画跑', '悍将', '焦糖',
  '耐克', 'nike', '阿迪', 'adidas', '亚瑟士', 'asics', '索康尼', 'saucony', '布鲁克斯', 'brooks',
  'hoka', '昂跑', '迪卡侬', 'kalenji', 'kiprun', '萨洛蒙', 'salomon', '凯乐石', '北面', '始祖鸟',
  'uto', 'craft', 'odlo', 'x-bionic', 'lululemon', '迈克达威', '奥尼捷', '黑冰',
];

function extractTags(text) {
  const tags = [];
  const pairs = [
    ['防风', ['防风', '风壳', '挡风']],
    ['防泼水', ['防泼水', '防水', 'gtx', 'gore']],
    ['加绒', ['加绒', '抓绒', '摇粒绒', '保暖', '羊毛', '美利奴', '德绒']],
    ['透气', ['透气', '网眼', '冰丝', '凉感', '速干', '排汗']],
    ['反光', ['反光', '夜跑']],
    ['防晒', ['防晒', 'upf', '遮阳']],
    ['竞速', ['碳板', '竞速', '比赛', '飞影', '160x', '飞电', 'vaporfly', 'alphafly']],
    ['缓震', ['缓震', '减震', '慢跑', '长距离', '稳定']],
    ['防滑', ['防滑', '越野', '大底']],
  ];
  for (const [tag, kws] of pairs) {
    if (kws.some((k) => text.includes(k))) tags.push(tag);
  }
  return tags;
}

export function classifyGearItem(rawTitle, meta = {}) {
  const title = String(rawTitle || '').trim();
  if (!title || title.length < 2) return { matched: false, reason: '名称过短' };
  const lower = title.toLowerCase();

  const hasExclude = EXCLUDE_KEYWORDS.some((kw) => lower.includes(kw.toLowerCase()));
  const hasBrand = BRAND_HINTS.some((b) => lower.includes(b.toLowerCase()));
  const tags = extractTags(lower);
  const isWarm = /加绒|抓绒|摇粒绒|保暖|羊毛|美利奴|德绒|厚|冬季/.test(lower);
  const isThin = /薄|超轻|凉感|冰丝|网眼|夏季|无袖/.test(lower);
  const isRunWord = /跑步|慢跑|夜跑|马拉松|越野|速干|压缩|运动|训练|健身|体测/.test(lower);

  if (hasExclude && !isRunWord && !hasBrand) {
    return { matched: false, reason: '非运动类日常消费' };
  }

  let category = null;
  let tempMin = 10;
  let tempMax = 25;

  // 1. Shoes
  if (/跑鞋|慢跑鞋|竞速鞋|碳板|马拉松鞋|越野鞋|飞影|160x|赤兔|飞电|两千公里|马赫|pegasus|nimbus|kayano|triumph|clifton|bondi/.test(lower) || ((hasBrand || isRunWord) && /鞋/.test(lower))) {
    category = 'shoes';
    tempMin = -10;
    tempMax = 40;
    if (!tags.includes('竞速') && !tags.includes('缓震')) tags.push('缓震');
  }
  // 2. Socks
  else if (/跑步袜|运动袜|压缩袜|精英袜|毛巾底袜|五指袜|船袜/.test(lower) || ((hasBrand || isRunWord) && /袜/.test(lower))) {
    category = 'socks';
    tempMin = -10;
    tempMax = 40;
    if (isWarm && !tags.includes('保暖')) tags.push('保暖');
    if (!isWarm && !tags.includes('透气')) tags.push('透气');
  }
  // 3. Accessories
  else if (/手套|空顶帽|遮阳帽|鸭舌帽|跑步帽|防晒帽|冷帽|护耳|发带|导汗带|止汗带|冰袖|袖套|腰包|水壶腰带|臂包|头灯/.test(lower)) {
    category = 'accessory';
    if (/手套|冷帽|护耳/.test(lower)) {
      tempMin = -12;
      tempMax = 10;
      if (/手套/.test(lower)) tags.push('手套');
      if (/帽|护耳/.test(lower)) tags.push('护耳帽');
    } else if (/冰袖|袖套|防晒|空顶帽|遮阳帽/.test(lower)) {
      tempMin = 15;
      tempMax = 40;
      if (/帽/.test(lower)) tags.push('遮阳帽');
      if (/袖/.test(lower)) tags.push('冰袖');
    } else {
      tempMin = -10;
      tempMax = 40;
    }
  }
  // 4. Outer layers
  else if (/皮肤衣|防晒衣|风壳|风衣|冲锋衣|马甲|夹克|连帽外套|防风外套|跑步外套|卫衣/.test(lower)) {
    category = 'outer_top';
    if (/羽绒|棉服|加绒|抓绒|夹克/.test(lower)) {
      tempMin = -5;
      tempMax = 11;
    } else if (/皮肤衣|防晒衣|风壳/.test(lower)) {
      tempMin = 8;
      tempMax = 21;
      if (!tags.includes('防风')) tags.push('防风');
    } else {
      tempMin = 4;
      tempMax = 16;
    }
  }
  // 5. Bottoms
  else if (/短裤|三分裤|五分裤|七分裤|长裤|紧身裤|压缩裤|跑步裤|运动裤|束脚裤|鲨鱼裤|瑜伽裤/.test(lower)) {
    category = 'bottom';
    if (/三分|五分|短裤/.test(lower)) {
      tempMin = 13;
      tempMax = 38;
      if (!tags.includes('透气')) tags.push('透气');
    } else if (isWarm) {
      tempMin = -6;
      tempMax = 10;
    } else {
      tempMin = 4;
      tempMax = 17;
    }
  }
  // 6. Base tops
  else if (/背心|工字背心|短袖|t恤|T恤|polo|POLO|长袖|打底|压缩衣|速干衣|立领|半拉链/.test(lower)) {
    if (!isRunWord && !hasBrand && !/速干|压缩|背心/.test(lower)) {
      return { matched: false, reason: '普通服饰未含运动特征' };
    }
    category = 'base_top';
    if (/背心/.test(lower)) {
      tempMin = 20;
      tempMax = 38;
    } else if (/短袖|t恤|T恤|半袖/.test(lower) && !/长袖/.test(lower)) {
      tempMin = 14;
      tempMax = 33;
    } else if (isWarm) {
      tempMin = -6;
      tempMax = 11;
    } else {
      tempMin = 6;
      tempMax = 18;
    }
  }

  if (!category) {
    return { matched: false, reason: '未识别为跑步穿戴装备' };
  }

  return {
    matched: true,
    name: title,
    category,
    tempMin,
    tempMax,
    tags: [...new Set(tags)],
    platform: meta.platform || '手动添加',
    price: meta.price ?? null,
    purchaseDate: meta.purchaseDate || '',
    inLaundry: false,
  };
}

export function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const s = String(text || '').replace(/^\uFEFF/, '');

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field.trim());
        field = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && s[i + 1] === '\n') i++;
        row.push(field.trim());
        if (row.some((c) => c !== '')) rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }
  row.push(field.trim());
  if (row.some((c) => c !== '')) rows.push(row);
  return rows;
}

export function decodeCsvBytes(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  // UTF-8 BOM
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return new TextDecoder('utf-8').decode(bytes).replace(/^\uFEFF/, '');
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('gb18030').decode(bytes);
  }
}

function inferPlatformFromText(text, fallback = '账单导入') {
  const s = String(text || '').toLowerCase();
  if (s.includes('淘宝') || s.includes('天猫')) return '淘宝';
  if (s.includes('京东')) return '京东';
  if (s.includes('拼多多')) return '拼多多';
  if (s.includes('得物') || s.includes('poizon')) return '得物';
  if (s.includes('抖音')) return '抖音商城';
  if (s.includes('支付宝')) return '支付宝账单';
  if (s.includes('微信')) return '微信账单';
  return fallback;
}

export function parseBillCsvBuffer(arrayBuffer, filename = '') {
  const text = decodeCsvBytes(arrayBuffer);
  const rows = parseCsvRows(text);
  const filePlatform = inferPlatformFromText(filename, '账单CSV');

  // Find header row (Alipay/WeChat CSVs start with 15-25 summary lines)
  let headerIdx = -1;
  for (let i = 0; i < Math.min(rows.length, 45); i++) {
    const joined = rows[i].join(',');
    const hasTitleCol = /商品说明|商品名称|商品/.test(joined);
    const hasAmountOrParty = /金额|交易对方|交易时间/.test(joined);
    if (hasTitleCol && hasAmountOrParty) {
      headerIdx = i;
      break;
    }
  }

  if (headerIdx < 0) {
    throw new Error('未能识别 CSV 表头，请确认导出的是支付宝或微信完整账单 CSV 文件');
  }

  const headers = rows[headerIdx].map((h) => h.trim());
  const findCol = (re) => headers.findIndex((h) => re.test(h));
  const titleIdx = findCol(/商品说明|商品名称|^商品$/);
  const partyIdx = findCol(/交易对方/);
  const amountIdx = findCol(/金额/);
  const timeIdx = findCol(/交易时间|付款时间|时间/);
  const statusIdx = findCol(/交易状态|当前状态/);
  const dirIdx = findCol(/收\/支|收支/);

  const isAlipay = headers.some((h) => /商家订单号|收\/支/.test(h) && /商品说明/.test(headers.join(',')));
  const defaultSource = isAlipay ? '支付宝账单' : filePlatform;

  const seen = new Set();
  const candidates = [];
  let totalRows = 0;

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.length < 2) continue;
    totalRows++;

    const status = statusIdx >= 0 ? (r[statusIdx] || '') : '';
    if (/交易关闭|已退款|已全额退款|失败/.test(status)) continue;

    const dir = dirIdx >= 0 ? (r[dirIdx] || '') : '';
    if (dir && /收入/.test(dir)) continue;

    const rawProduct = titleIdx >= 0 ? (r[titleIdx] || '').trim() : '';
    const rawParty = partyIdx >= 0 ? (r[partyIdx] || '').trim() : '';
    if (!rawProduct || rawProduct === '/' || rawProduct === '-') continue;

    const fullTitle =
      rawParty && !rawProduct.includes(rawParty) && rawParty.length <= 16 && !/^\d+$/.test(rawParty)
        ? `${rawProduct}（${rawParty}）`
        : rawProduct;

    const amtRaw = amountIdx >= 0 ? String(r[amountIdx] || '').replace(/[¥￥,\s]/g, '') : '';
    const price = amtRaw && !Number.isNaN(Number(amtRaw)) ? Math.abs(Number(amtRaw)) : null;
    const dateMatch = timeIdx >= 0 ? String(r[timeIdx] || '').match(/\d{4}-\d{2}-\d{2}/) : null;
    const purchaseDate = dateMatch ? dateMatch[0] : '';
    const platform = inferPlatformFromText(`${rawParty} ${rawProduct}`, defaultSource);

    const parsed = classifyGearItem(fullTitle, { platform, price, purchaseDate });
    if (!parsed.matched) continue;

    const dedupeKey = `${parsed.category}::${rawProduct.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    candidates.push({
      id: `imp-${i}-${candidates.length}`,
      ...parsed,
      selected: true,
    });
  }

  return {
    sourceLabel: defaultSource,
    totalRows,
    candidates,
  };
}

export function parseOrderText(rawText, defaultPlatform = '自动识别') {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const seen = new Set();
  const candidates = [];

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    // Standalone price line attaches to previous candidate if missing price
    const soloPrice = line.match(/^(?:实付款|合计|总价)?\s*[¥￥]?\s*(\d+(?:\.\d{1,2})?)\s*元?$/);
    if (soloPrice && candidates.length > 0 && candidates[candidates.length - 1].price == null) {
      candidates[candidates.length - 1].price = Number(soloPrice[1]);
      continue;
    }

    // Ignore pure UI status/noise lines
    if (
      /^(?:订单号|运单号|物流|已签收|交易成功|交易关闭|待收货|已完成|确认收货|再来一单|申请售后|查看物流|共\d+件商品|\d{4}-\d{2}-\d{2})/.test(line) &&
      line.length < 32
    ) {
      continue;
    }

    let platform = defaultPlatform === '自动识别' ? inferPlatformFromText(line, '订单粘贴') : defaultPlatform;

    const priceMatch = line.match(/(?:实付款|¥|￥)\s*(\d+(?:\.\d{1,2})?)/);
    const price = priceMatch ? Number(priceMatch[1]) : null;
    const dateMatch = line.match(/\d{4}-\d{2}-\d{2}/);
    const purchaseDate = dateMatch ? dateMatch[0] : '';

    // Clean brackets, trailing prices, and order status buttons
    line = line
      .replace(/^【(?:淘宝|天猫|京东|京东自营|拼多多|得物|抖音商城|抖音)】\s*/g, '')
      .replace(/(?:实付款|合计)?\s*[¥￥]\s*\d+(?:\.\d{1,2})?/g, '')
      .replace(/\s+(?:已签收|交易成功|已完成|待发货|待收货|确认收货|再来一单|完成)(?:$|[\s,，].*$)/g, '')
      .trim();

    if (line.length < 3) continue;

    const parsed = classifyGearItem(line, { platform, price, purchaseDate });
    const dedupeKey = `${parsed.category || 'other'}::${line.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    if (parsed.matched) {
      candidates.push({
        id: `txt-${i}-${candidates.length}`,
        ...parsed,
        selected: true,
      });
    } else if (line.length >= 4 && line.length <= 60 && !/^(实付款|订单|快递)/.test(line)) {
      // Keep unmatched short lines unchecked so user can manually include custom gear names
      candidates.push({
        id: `txt-${i}-${candidates.length}`,
        matched: false,
        name: line,
        category: 'base_top',
        tempMin: 10,
        tempMax: 24,
        tags: [],
        platform,
        price,
        purchaseDate,
        inLaundry: false,
        selected: false,
        reason: parsed.reason,
      });
    }
  }

  // Matched items first
  candidates.sort((a, b) => Number(b.matched) - Number(a.matched));
  return { totalLines: lines.length, candidates };
}

// ======================== WEATHER-LINKED OUTFIT ENGINE ========================

function scoreGearForSlot(item, effectiveTemp, flags, dayPlan) {
  const minT = Number(item.tempMin ?? 10);
  const maxT = Number(item.tempMax ?? 25);
  const mid = (minT + maxT) / 2;
  let score = 0;

  if (effectiveTemp >= minT && effectiveTemp <= maxT) {
    score += 100 - Math.abs(effectiveTemp - mid) * 2.2;
  } else {
    const dist = effectiveTemp < minT ? minT - effectiveTemp : effectiveTemp - maxT;
    score += 45 - dist * 7;
  }

  const tags = item.tags || [];
  if (flags.windy && tags.includes('防风')) score += 18;
  if (flags.rainy && tags.includes('防泼水')) score += 24;
  if (flags.rainy && tags.includes('防滑')) score += 18;
  if (flags.isNight && tags.includes('反光')) score += 12;
  if (flags.highUv && tags.includes('防晒')) score += 14;
  if (effectiveTemp >= 22 && tags.includes('透气')) score += 10;
  if (effectiveTemp <= 8 && tags.includes('加绒')) score += 12;

  if (item.category === 'shoes') {
    const title = String(dayPlan?.title || '');
    const isSpeed = dayPlan?.type === 'interval' || /测试|间歇|阈值|加速/.test(title);
    if (isSpeed && tags.includes('竞速')) score += 22;
    else if (!isSpeed && tags.includes('缓震')) score += 18;
    if (dayPlan?.isLong && tags.includes('缓震')) score += 10;
  }

  return score;
}

function describeExpectedGear(slotId, effectiveTemp, flags, dayPlan) {
  if (slotId === 'base_top') {
    if (effectiveTemp >= 22) return '透气速干背心或超薄短袖';
    if (effectiveTemp >= 15) return '速干短袖跑步 T 恤';
    if (effectiveTemp >= 7) return '贴身速干长袖打底';
    return '加绒保暖速干长袖';
  }
  if (slotId === 'outer_top') {
    if (flags.rainy) return '防泼水轻量跑步皮肤衣 / 风壳';
    if (effectiveTemp <= 6) return '抓绒/防风跑步外套';
    return '超轻防风皮肤衣（跑热可系腰间）';
  }
  if (slotId === 'bottom') {
    if (effectiveTemp >= 13) return '三分/五分透气跑步短裤';
    if (effectiveTemp >= 6) return '春秋薄款跑步长裤 / 紧身裤';
    return '冬季加绒防风长裤';
  }
  if (slotId === 'shoes') {
    if (flags.rainy) return '抓地防滑缓震跑鞋';
    const isSpeed = dayPlan?.type === 'interval' || /测试|间歇|阈值/.test(dayPlan?.title || '');
    return isSpeed ? '轻量竞速 / 碳板跑鞋' : '日常缓震慢跑鞋';
  }
  if (slotId === 'socks') {
    return effectiveTemp <= 6 ? '加厚毛巾底保暖运动袜' : '透气防磨运动袜';
  }
  if (slotId === 'accessory') {
    const parts = [];
    if (effectiveTemp <= 9) parts.push('保暖手套 / 护耳发带');
    if (flags.highUv && !flags.isNight) parts.push('空顶遮阳帽 / 冰袖');
    if (flags.isNight) parts.push('反光配件 / 亮色标识');
    if ((dayPlan?.distanceKm || 0) >= 10) parts.push('贴身跑步腰包补给');
    return parts.join(' + ') || '轻量导汗带 / 钥匙腰包';
  }
  return '对应跑步装备';
}

export function recommendOutfit({ weatherSlot, dayPlan, wardrobeItems = [] }) {
  const slot = weatherSlot || {
    label: '参考天气',
    temp: 14,
    apparentTemp: 13,
    humidity: 55,
    windSpeed: 10,
    precipProb: 10,
    precipMm: 0,
    uvIndex: 2,
    weatherLabel: '晴朗',
    emoji: '☀️',
    rainy: false,
    snowy: false,
    isDay: true,
    isNight: false,
  };

  const title = String(dayPlan?.title || '轻松跑');
  let intensityLabel = '轻松有氧跑 · 无额外升温修正';
  let intensityOffset = 0;

  if (dayPlan?.type === 'rest') {
    intensityLabel = '休息恢复日（按热身散步体感评估）';
    intensityOffset = -1.5;
  } else if (dayPlan?.type === 'strength') {
    intensityLabel = '力量/核心日（室内为主，室外热身略凉）';
    intensityOffset = -1.0;
  } else if (dayPlan?.type === 'interval' || /测试|间歇|阈值/.test(title)) {
    intensityLabel = '间歇/阈值高强度 · 跑中体感 +2.5°C';
    intensityOffset = 2.5;
  } else if (dayPlan?.isLong || (dayPlan?.distanceKm || 0) >= 8) {
    intensityLabel = '长距离耐力跑 · 后半程防失温 -1°C';
    intensityOffset = -1.0;
  }

  const effectiveTemp = Number((slot.apparentTemp + intensityOffset).toFixed(1));
  const flags = {
    windy: (slot.windSpeed || 0) >= 18,
    rainy: Boolean(slot.rainy),
    isNight: Boolean(slot.isNight),
    highUv: Boolean(!slot.isNight && (slot.uvIndex || 0) >= 5),
  };

  const available = (wardrobeItems || []).filter((it) => !it.inLaundry);
  const needOuter = effectiveTemp < 13 || (flags.windy && effectiveTemp < 18) || flags.rainy;
  const needAccessory =
    effectiveTemp <= 9 || flags.highUv || flags.isNight || (dayPlan?.distanceKm || 0) >= 10;

  const slotIds = ['base_top'];
  if (needOuter) slotIds.push('outer_top');
  slotIds.push('bottom', 'shoes', 'socks');
  if (needAccessory) slotIds.push('accessory');

  const recommendations = slotIds.map((catId) => {
    const meta = CATEGORY_MAP[catId];
    const pool = available
      .filter((it) => it.category === catId)
      .map((item) => ({ item, score: scoreGearForSlot(item, effectiveTemp, flags, dayPlan) }))
      .sort((a, b) => b.score - a.score);

    const expected = describeExpectedGear(catId, effectiveTemp, flags, dayPlan);
    const best = pool[0] || null;
    const isGoodFit = best && best.score >= 55;

    return {
      categoryId: catId,
      label: meta.label,
      icon: meta.icon,
      expected,
      matchedItem: best ? best.item : null,
      fitOk: Boolean(isGoodFit),
      alternatives: pool.slice(1, 3).map((x) => x.item),
      laundryCount: (wardrobeItems || []).filter((it) => it.category === catId && it.inLaundry).length,
    };
  });

  const tips = [];
  tips.push(`跑步热起来后体感会比静止高 8–10°C，出门头 5 分钟微凉最合适（当前折算穿衣参考温度 ${effectiveTemp}°C）。`);
  if (flags.windy) tips.push(`风速约 ${slot.windSpeed} km/h，记得拉好防风层拉链，护好胸腹与颈部。`);
  if (flags.rainy) tips.push(`降水概率 ${slot.precipProb}%，建议带帽檐帽挡雨，优先穿防滑跑鞋、避开光滑石板路。`);
  if (flags.isNight) tips.push('夜跑建议选亮色或带反光条装备，配速再稳也要注意路口来车。');
  if (effectiveTemp <= 10) tips.push('偏凉天气容易「冷启动」拉伤小腿前侧/脚踝，先快走 3–5 分钟活动踝关节再起跑。');
  if (effectiveTemp >= 24) tips.push('天气偏热注意降速看心率，跑后及时补充电解质水。');

  let headline = '';
  if (effectiveTemp >= 22) headline = '清凉单层短打';
  else if (effectiveTemp >= 14) headline = '单层短袖/短裤轻快配';
  else if (effectiveTemp >= 7) headline = '长袖打底 + 防风外层（洋葱穿法）';
  else headline = '保暖打底 + 防风外套 + 护手防寒';

  const summaryItems = recommendations
    .filter((r) => r.matchedItem)
    .slice(0, 3)
    .map((r) => r.matchedItem.name);

  return {
    effectiveTemp,
    intensityLabel,
    headline,
    recommendations,
    tips,
    summaryLine: summaryItems.length
      ? `从你衣柜匹配：${summaryItems.join(' + ')}`
      : '衣柜暂无匹配装备，点此快速导入淘宝/京东/支付宝购买记录',
    missingCount: recommendations.filter((r) => !r.matchedItem || !r.fitOk).length,
  };
}
