// Full Two-Stage Max-Performance Roadmap ("高强科学拉满版"):
// Stage A: 15-week Half Marathon (2027-02-28 Nanjing Xianlin 21.1km, target 1:45~1:52)
// Stage B: 2027 Autumn Full Marathon (42.195km, target 3:35~3:50)
// Anchored to Wednesday 2026-11-18 (Week 1 ramp-in) -> Week 2 Mon 2026-11-23 ... Week 15 Sun 2027-02-28

export const HR_ZONES = [
  { zone: 'Z1', name: '恢复热身', range: '≤ 146 bpm', color: '#64748B', desc: '慢走 / 热身冷身' },
  { zone: 'Z2', name: '轻松有氧（主力）', range: '147 ~ 163 bpm', color: '#0D9488', desc: '能说完整句子，占80%跑量（恢复日 ≤156）' },
  { zone: 'Z3', name: '稳态 / 马配速', range: '164 ~ 178 bpm', color: '#2563EB', desc: '稳健略费力，全马/节奏区' },
  { zone: 'Z4', name: '乳酸阈值（T）', range: '179 ~ 191 bpm', color: '#D97706', desc: '半马后段 / 阈值巡航区（HMP 174~185）' },
  { zone: 'Z5', name: 'VO2max 间歇（I）', range: '192 ~ 210 bpm', color: '#EA580C', desc: '最大摄氧量拔高区间' },
];

export const DAILY_NUTRITION_ITEMS = [
  {
    id: 'breakfast',
    title: '早餐（07:30~09:00）',
    detail: '2 个包子/馒头+粥 + 2 个水煮蛋 + 250ml 纯奶或豆浆',
  },
  {
    id: 'lunch',
    title: '午餐主油箱（11:30~13:00）',
    detail: '大碗白米饭 + 1~2 份荤菜（鸡腿/牛肉/鱼/瘦肉）+ 绿叶青菜',
  },
  {
    id: 'pre-run',
    title: '跑前加餐（跑前 45~60m）',
    detail: '1 根香蕉 或 2 片吐司 + 200ml 温水（距上顿 >3.5h 必吃防腿软）',
  },
  {
    id: 'dinner',
    title: '晚餐（跑前 2~2.5h 吃完）',
    detail: '首选米饭配菜；吃清汤面/牛肉面必加 2 蛋或加肉、少喝汤',
  },
  {
    id: 'post-run',
    title: '跑后 30~45m 黄金修复',
    detail: '1 盒纯奶/酸奶 + 香蕉/小面包/卤蛋 + 400ml 温水',
  },
  {
    id: 'water',
    title: '全天饮水 ≥ 1.8~2.2 L',
    detail: '尿液呈浅柠檬黄 = 血容量满格，同配速心率不虚高',
  },
];

export const DORM_PANTRY_TIPS = [
  '🛒 宿舍常备 4 样弹药：整箱纯牛奶 / 香蕉+吐司+即食燕麦 / 即食卤蛋或鸡胸肉肠 / 电解质粉',
  '🍚 米饭 vs 面条：日常与周六晚长跑前首选米饭+双荤一素；吃面必额外加蛋加肉、少油少汤',
  '🚫 避坑红线：严禁全天只吃 1 顿出门跑步；跑前 2 小时避开炸鸡/重油麻辣烫/大量红薯豆类',
];

export const DEFAULT_STRENGTH_EXERCISES = [
  {
    id: 'eccentric-calf',
    name: '扶墙提踵',
    target: '护跟腱 · 防小腿痛',
    sets: 3,
    lightSets: 2,
    repsText: '15~20 次',
    mode: 'reps',
    workSeconds: 0,
    restSeconds: 45,
    cue: '双手扶墙站稳，2 秒踮起至最高点，3 秒慢放脚跟落地，控制全程稳定不借力。后期轻松可切单脚或加大慢放离心。',
  },
  {
    id: 'tibialis-raise',
    name: '靠墙勾脚尖',
    target: '胫骨前肌 · 防骨膜炎',
    sets: 3,
    lightSets: 2,
    repsText: '15~20 次',
    mode: 'reps',
    workSeconds: 0,
    restSeconds: 40,
    cue: '后背贴墙，脚跟离墙约 30cm，用力向上勾起脚尖，顶峰停 1 秒，做到小腿前侧微酸。',
  },
  {
    id: 'glute-bridge',
    name: '正常双腿臀桥',
    target: '激活臀肌 · 给膝盖减压',
    sets: 3,
    lightSets: 2,
    repsText: '15~20 次',
    mode: 'reps',
    workSeconds: 0,
    restSeconds: 45,
    cue: '仰卧屈膝双脚踩实地面，夹紧臀部顶髋至肩-髋-膝成直线，顶峰停 1 秒再慢放，注意别用腰硬顶。',
  },
  {
    id: 'split-squat',
    name: '分腿蹲',
    target: '下肢稳定 · 防膝内扣',
    sets: 3,
    lightSets: 2,
    repsText: '每侧 10~12 次',
    mode: 'reps',
    workSeconds: 0,
    restSeconds: 50,
    cue: '原地前后分腿站稳（不用搭凳子），慢速下蹲至后膝接近地面，全程盯住前膝对准脚尖方向，不要往里扣。',
  },
  {
    id: 'plank',
    name: '平板支撑',
    target: '稳核心 · 防后程塌腰',
    sets: 3,
    lightSets: 2,
    repsText: '45~60 秒',
    mode: 'timed',
    workSeconds: 45,
    restSeconds: 45,
    cue: '肘支撑，收紧腹部与臀部，身体保持一条直线不塌腰，正常匀速呼吸不要憋气。',
  },
];

// Helper to add days to YYYY-MM-DD safely in local calendar math
export function addDays(dateStr, offset) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offset);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function getTodayStr() {
  const now = new Date();
  const yy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

const WEEKDAY_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
export function formatDateCN(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return {
    full: `${y}年${m}月${d}日`,
    short: `${m}/${d}`,
    md: `${m}月${d}日`,
    weekday: WEEKDAY_CN[dt.getDay()],
    dayOfWeek: dt.getDay(),
  };
}

// Week templates: days offset from Monday of each week (0=Mon..6=Sun), except Week 1 starts Wed 2026-11-18
const WEEK_SPECS = [
  {
    week: 1,
    phase: '阶段一 · 组织适应',
    isDeload: false,
    plannedKm: 11.0,
    startOffsetFromStartDate: 0, // Wed 2026-11-18
    days: [
      {
        offset: 0, // Wed 11-18
        type: 'run',
        title: 'W1-D1 轻松适应跑',
        distanceKm: 3.0,
        hrZone: 'Z2 · 147~163 bpm',
        paceRef: '6:10~6:50 /km',
        steps: ['热身 300m（Z1 慢走/极慢跑）', '主段 2.4km（严格控心率 147~163 bpm）', '冷身 300m（Z1 慢跑+走）'],
        note: '第1周刻意不加加速跑，先让跟腱与膝盖温和适应落地冲击。',
      },
      {
        offset: 1, // Thu 11-19
        type: 'strength',
        title: '下肢防伤力量 15分钟',
        distanceKm: 0,
        hrZone: '徒手力量 + 拉伸',
        paceRef: '约 15~20 分钟',
        steps: ['离心提踵 3×12~15', '靠墙勾脚尖 3×15~20', '臀桥 3×15', '弓箭步 3×10/侧', '平板支撑 3×45s'],
        note: '可选加 30 分钟低冲击交叉有氧（单车/椭圆机/快走，心率 142~156 bpm）。',
      },
      {
        offset: 2, // Fri 11-20
        type: 'run',
        title: 'W1-D2 轻松有氧跑',
        distanceKm: 3.5,
        hrZone: 'Z2 · 147~163 bpm',
        paceRef: '6:10~6:50 /km',
        steps: ['热身 300m（Z1）', '主段 2.9km（Z2 147~163 bpm，心率高就快走降心率）', '冷身 300m（Z1）'],
        note: '到了 3.5km 即使觉得很轻松也要果断停表，保护软组织。',
      },
      {
        offset: 3, // Sat 11-21
        type: 'rest',
        title: '彻底休跑恢复日',
        distanceKm: 0,
        hrZone: '完全休息 / 轻拉伸',
        paceRef: '睡眠 ≥ 7.5 小时',
        steps: ['小腿腓肠肌与比目鱼肌拉伸各 60s', '大腿前侧与臀部拉伸', '控制日常步数，避免暴走攒疲劳'],
        note: '恢复本身就是训练的一部分，静息心率回落到 50~53 bpm 说明恢复到位。',
      },
      {
        offset: 4, // Sun 11-22
        type: 'run',
        title: 'W1-D3 耐力初探长跑',
        distanceKm: 4.5,
        hrZone: 'Z2 · 147~163 bpm',
        paceRef: '6:15~6:55 /km',
        steps: ['热身 400m（Z1）', '主段 3.7km（Z2 147~163 bpm，尽量选平路匀速）', '冷身 400m（Z1）'],
        note: '周日早上先看静息心率：≤53 正常跑 4.5km；若 ≥55 或腿沉，缩减到 3.5km。',
      },
    ],
  },
  {
    week: 2,
    phase: '阶段一 · 组织适应',
    isDeload: false,
    plannedKm: 13.0,
    days: [
      { dow: 1, type: 'rest', title: '周一休跑恢复', distanceKm: 0, hrZone: '休息 / 泡沫轴', paceRef: '10分钟拉伸', steps: ['下肢放松拉伸', '检查小腿胫骨与膝盖有无按压痛'], note: '充分恢复，保持作息。' },
      { dow: 2, type: 'rest', title: '熬夜补觉休跑日', distanceKm: 0, hrZone: '静息心率 59 · 熔断休息', paceRef: '早睡补回 8 小时+', steps: ['昨晚睡眠偏短且晨起静息心率升至 59 bpm，按零伤病原则主动休跑', '本周课表顺延为周三 / 周五 / 周日隔天跑'], note: '熬夜后不硬顶，睡饱明天再跑收益更高。' },
      { dow: 3, type: 'run', title: 'W2-D1 轻松跑（护踝加长热身）', distanceKm: 3.5, hrZone: 'Z2 · 147~163 bpm', paceRef: '6:15~6:55 /km', steps: ['跑前快走 3~5 分钟 + 原地绕脚踝各 15 圈', '热身 600m（Z1 极慢跑，前 500m 绝不提速）', '主段 2.6km（Z2 147~163 bpm，松开最上 1~2 格鞋带）', '冷身 300m（Z1 慢跑+走）'], note: '由周二顺延；如晨起静息心率仍偏高或脚腕不适，进一步放慢配速。' },
      { dow: 4, type: 'strength', title: '下肢防伤力量 15~20分钟（暂免勾脚尖）', distanceKm: 0, hrZone: '护踝 4 动作 + 可选交叉有氧', paceRef: '15~20 分钟', steps: ['离心提踵 3×15（3 秒慢放）', '臀桥 / 单腿臀桥 3×12~15', '徒手弓箭步 3×10/侧', '平板支撑 3×50s（本周暂跳过「靠墙勾脚尖」）'], note: '本周保护脚腕前侧胫骨前肌，暂不做靠墙勾脚尖。' },
      { dow: 5, type: 'run', title: 'W2-D2 轻松有氧跑', distanceKm: 4.0, hrZone: 'Z2 · 147~163 bpm', paceRef: '6:10~6:50 /km', steps: ['热身 300m（Z1）', '主段 3.4km（Z2 147~163 bpm）', '冷身 300m（Z1）'], note: '留意把慢跑步频维持在 172~180 spm，落地声音越轻越好。' },
      { dow: 6, type: 'rest', title: '周六休跑恢复', distanceKm: 0, hrZone: '完全休息 / 轻拉伸', paceRef: '为周日长跑蓄力', steps: ['小腿与大腿轻拉伸', '早睡保证充足恢复'], note: '隔天跑节奏，留足体力给明天 5.5km 长跑。' },
      { dow: 0, type: 'run', title: 'W2-D3 轻松长跑', distanceKm: 5.5, hrZone: 'Z2 · 147~163 bpm', paceRef: '6:15~6:55 /km', steps: ['热身 500m（Z1）', '主段 4.5km（Z2 147~163 bpm，前 2km 故意放慢）', '冷身 500m（Z1）'], note: '平稳突破 5.5km，后半程若心率漂高可走 45 秒再慢跑。' },
    ],
  },
  {
    week: 3,
    phase: '阶段一 · 拿证 ① 周（已完成）',
    isDeload: false,
    plannedKm: 13.9,
    days: [
      { dow: 1, type: 'rest', title: '周一休跑恢复', distanceKm: 0, hrZone: '休息 / 拉伸', paceRef: '恢复日', steps: ['拉伸放松 + 充足睡眠'], note: '第 3 周顺天气提前于周四 12-03 抢跑拿下第 1 张 10K 达标证书。' },
      { dow: 2, type: 'run', title: 'W3-D1 轻松跑 3.8km（睡眠<6h取消加速）', distanceKm: 3.8, hrZone: 'Z2 · 147~163 bpm', paceRef: '6:00~6:45 /km', steps: ['轻松跑 3.8km（Z2 147~163 bpm），昨晚仅睡 4.8h 取消加速跑'], note: '12-01 实跑 4.01km（均心率 150 bpm）。' },
      { dow: 3, type: 'strength', title: '防伤力量 + 鱼雷6（下雨勿路骑）', distanceKm: 0, hrZone: '防伤力量', paceRef: '15~20 分钟', steps: ['完成下肢防伤力量 3 组，雨天严禁公路车上路', '⏰ 12-02 10:00 仙林半马开启预报名（12-18 截止）'], note: '为次日提前抢跑首场 10K 留足腿力。' },
      { dow: 4, type: 'run', title: '🎯 W3-D2 提前抢跑拿证 ①：10K 达标跑', distanceKm: 10.1, hrZone: 'Z2 保护 · ≤167 bpm', paceRef: '7:30 /km（稳控完赛）', steps: ['趁 12-03 天气干爽提前拿下第 1 张 10K 完赛证书（避开后续连续降雨）', '热身 0.38km + 连续跑完 10.01km'], note: '12-03 实跑 10.39km（10K 用时 1:15:13，均心率 167），顺利拿证 ①！' },
      { dow: 5, type: 'rest', title: '🛌 首场 10K 后彻底休跑恢复', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['消化首场 10K（Load 85）负荷，充分拉伸小腿与股四头肌'], note: '大负荷后主动休跑防胫骨骨膜炎。' },
      { dow: 6, type: 'rest', title: '🛌 休跑躲雨恢复（首场 10K 已于 12-03 完成）', distanceKm: 0, hrZone: '深度恢复', paceRef: '恢复日', steps: ['原定周六 10K 已提前完成，今日继续彻底休跑'], note: '核对第 1 张 10K 电子完赛证书。' },
      { dow: 0, type: 'rest', title: '🌧️ 暴雨休跑恢复日', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['暴雨天气在家休跑放松，静候下周拿下第 2 张 10K 证书'], note: '连休 3 天满血进入 W4！' },
    ],
  },
  {
    week: 4,
    phase: '阶段一 · 拿证 ② + 仙马预报名（已完成）',
    isDeload: true,
    plannedKm: 13.8,
    days: [
      { dow: 1, type: 'run', title: 'W4-D1 提前排酸跑 3.7km', distanceKm: 3.7, hrZone: 'Z2 · 162 bpm', paceRef: '7:44 /km', steps: ['12-07 晚完成 3.66km 排酸跑（步频 163 spm，Load 28）', '跑后充分拉伸小腿早睡'], note: '提前完成排酸跑，周二雨天顺势休跑。' },
      { dow: 2, type: 'rest', title: '🛌 休跑恢复（12-07 已提前跑完排酸）', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['周二湿冷小雨彻底休跑，泡沫轴轻滚小腿与股四头肌'], note: '早睡补觉让静息心率稳步回落。' },
      { dow: 3, type: 'strength', title: '室内减量防伤力量 15m（小雨勿路骑）', distanceKm: 0, hrZone: '减量 2 组', paceRef: '15 分钟', steps: ['减量 2 组防伤力量，雨天不路骑，留腿力给周四第 2 场 10K'], note: '稳守下肢刚性。' },
      { dow: 4, type: 'run', title: '🎯 W4-D2 提前抢跑拿证 ②：10K 达标跑 + 仙马报名', distanceKm: 10.1, hrZone: 'Z2 保护 · ≤164 bpm', paceRef: '8:09 /km（稳控完赛）', steps: ['趁 12-10 天气窗口提前拿下第 2 张 10K 完赛证书（实跑 10.02km，均心率 164）', '📮 当晚即成功提交 2027 南京仙林半马预报名（远早于 12-18 截止）！'], note: '两张 10K 证书 + 仙马预报名全部顺利通关！' },
      { dow: 5, type: 'rest', title: '🛌 第 2 场 10K 后彻底休跑恢复', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['消化第 2 场 10K（Load 84）大负荷，拉伸放松'], note: '任务圆满完成，安心恢复。' },
      { dow: 6, type: 'rest', title: '🌧️ 冷雨休跑恢复（第 2 场 10K 已于 12-10 完成）', distanceKm: 0, hrZone: '深度恢复', paceRef: '恢复日', steps: ['冷雨天气彻底休跑，泡沫轴放松小腿'], note: '保护跟腱与膝盖。' },
      { dow: 0, type: 'rest', title: '🌧️ 大雨休跑恢复（仙马预报名已提交）', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['大雨在家休跑补觉，准备下周开启 W5'], note: '阶段一 100% 达标收官！' },
    ],
  },
  {
    week: 5,
    phase: '阶段二 · 暴雪过渡重启周（已完成）',
    isDeload: false,
    plannedKm: 15.5,
    days: [
      { dow: 1, type: 'rest', title: '周一休跑恢复', distanceKm: 0, hrZone: '休息 / 拉伸', paceRef: '恢复日', steps: ['充分恢复，留意本周寒潮降雪天气窗口'], note: '受寒潮暴雪影响，本周按天气窗口灵活完成 3 次有效有氧跑。' },
      { dow: 2, type: 'rest', title: '休跑顺延（降温过渡）', distanceKm: 0, hrZone: '休息恢复', paceRef: '早睡 ≥8h', steps: ['周二顺延休跑，避开湿滑降温'], note: '周三起见缝插针抢晴跑。' },
      { dow: 3, type: 'run', title: 'W5-D1 温和重启轻松跑 4.5km', distanceKm: 4.5, hrZone: 'Z2 · 步频 165+', paceRef: '7:45 /km', steps: ['无冰路面温和重启跑 4.5km（实跑 4.86km，均心率 167）'], note: '平稳恢复跑步节奏。' },
      { dow: 4, type: 'run', title: '🌟 W5-D2 抢晴稳态有氧 6.5km（跳过变速，稳 Z2）', distanceKm: 6.5, hrZone: 'Z2 · 147~163 bpm', paceRef: '8:10 /km', steps: ['抢在暴雪前完成稳态有氧 6.5km（实跑 6.00km，均心率 157 bpm）'], note: '暴雪前最关键的一堂有氧课。' },
      { dow: 5, type: 'strength', title: '🏠 降雪居家课 ①：防伤力量 + 室内有氧', distanceKm: 0, hrZone: '居家力量 + 核心', paceRef: '30 分钟', steps: ['降雪禁路骑，改为室内防伤力量 3 组 + 核心激活'], note: '安全第一，不冒结冰滑倒风险。' },
      { dow: 6, type: 'rest', title: '❄️ 31mm 暴雪彻底休跑恢复', distanceKm: 0, hrZone: '暴雪休跑', paceRef: '早睡 ≥8h', steps: ['31mm 暴雪严禁出门硬跑，室内拉伸恢复'], note: '静待周日路面化冰。' },
      { dow: 0, type: 'run', title: 'W5-D3 暴雪后温和重启跑 4.5km', distanceKm: 4.5, hrZone: 'Z2 轻松有氧', paceRef: '8:45 /km', steps: ['雪后挑干净路段温和重启 4.5km（实跑 4.66km，均心率 163）'], note: '暴雪周实跑 15.52km，下周 W6 正式满血开启硬核模式！' },
    ],
  },
  {
    week: 6,
    phase: '阶段二 · 硬核满血重启周（本周）',
    isDeload: false,
    plannedKm: 35.0,
    days: [
      { dow: 1, type: 'rest', title: '周一休跑恢复', distanceKm: 0, hrZone: '休息 / 拉伸', paceRef: '恢复日', steps: ['小腿拉伸与泡沫轴放松，开启严格硬核训练模式'], note: '本周正式解锁 4×5m 乳酸阈值课，周日 10K 强提收官！' },
      { dow: 2, type: 'run', title: 'W6-D1 轻松有氧跑 5.5km（睡眠<6h取消缓坡）', distanceKm: 5.5, hrZone: 'Z2 · 147~163 bpm', paceRef: '8:15 /km', steps: ['因前晚睡眠 5.4h 按铁律取消缓坡短冲，纯 Z2 轻松跑 5.5km（实跑 5.90km）'], note: '稳住有氧底盘，为周三阈值课蓄力。' },
      { dow: 3, type: 'run', title: '🔥 W6-D2 乳酸阈值硬课 7.0km（4×5m @ 175~186 bpm）', distanceKm: 7.0, hrZone: 'T 175~186 bpm', paceRef: '阈值 4×5m + 90s 慢跑', steps: ['热身 1.5km + 4 组×(5m 顶进 175~186 bpm 阈值区 + 90s 慢跑恢复) + 冷身 1.0km', '由周四调至周三提前完成，实跑 6.88km（主段 3.61km 均心率 187 / 配速 6:48）'], note: '首次解锁硬核阈值课，穿强风 2 Pro 顺利交卷！' },
      { dow: 4, type: 'rest', title: '🛌 周四机动休跑（稳态跑顺延至周五）', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['周四晚不便开跑，主动消化周三阈值硬课负荷，原稳态跑顺延至周五'], note: '灵活微调但不丢当周跑量。' },
      { dow: 5, type: 'run', title: 'W6-D3 稳态有氧 5.5km（由周四顺延，步频≥170）+ 防伤力量', distanceKm: 5.5, hrZone: 'Z2 · 150~163 bpm', paceRef: '步频 ≥169 spm', steps: ['补跑周四顺延的稳态有氧 5.5km（实跑 5.51km，步频 169 spm）', '跑后完成防伤力量 3 组'], note: '节奏稳健，步频明显拉升。' },
      { dow: 6, type: 'run', title: 'W6-D4 节奏稳态跑 7.0km（步频≥170）', distanceKm: 7.0, hrZone: 'Z2 · 150~165 bpm', paceRef: '步频 ≥170 spm', steps: ['稳态跑 7.0km 盯住步频 ≥170 spm（实跑 7.20km，步频 171 spm / 均心率 159 / 负解耦 -5.7%！）'], note: '迄今有氧效率最高的一跑，早睡迎接明天 10K 收官！' },
      { dow: 0, type: 'run', title: '🔥 W6-D5 进阶级长跑 10.0km（末 2.5k 强提 168~178）', distanceKm: 10.0, hrZone: 'Z2 + 末 2.5k 168~178', paceRef: '前7k Z2 + 末2.5k强提', steps: ['尽量下午 14:00~16:30 白天暖和时跑！穿一体成型 5 代或马力 2 Pro', '热身 500m + 主段 6.5km 稳 Z2（步频 ≥170）+ 末段 2.5km 强提 168~178 bpm + 冷身 500m'], note: '拿下今天 10K 后本周突破 35.5km，明天周一强制休跑压降 ACWR！' },
    ],
  },
  {
    week: 7,
    phase: '阶段二 · 控ACWR + 换鞋平地唤醒（纯跑版）',
    isDeload: false,
    plannedKm: 27.8,
    days: [
      { dow: 1, type: 'rest', title: '🛌 强制休跑（压降 ACWR 消化 W6 大跑量）', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['W6 跑量飙升至 35.49km 后 ACWR 达 2.39，周一严禁加跑！', '全身拉伸 + 泡沫轴放松小腿，睡满 8 小时'], note: '已完成彻底休跑，ATL 开始稳步回落。' },
      { dow: 2, type: 'rest', title: '🛌 W7 周二睡眠熔断休跑补觉（5.35h/52分）', distanceKm: 0, hrZone: '睡眠铁律熔断', paceRef: '早睡还欠觉 ≥8h', steps: ['昨晚舍友打呼噜仅睡 5.35h（评分 52，静息心率 57），严格触发睡眠铁律主动休跑！', '自本周起全面切换为「纯跑 + 新版 5 动作防伤力量」版'], note: '彻底消化疲劳把 ACWR 压回安全区。' },
      { dow: 3, type: 'run', title: 'W7-D1 3.8km 止损保护跑（强风2 Pro 偏硬诱发胫前发紧）', distanceKm: 3.8, hrZone: 'Z2 · 155 bpm（止损）', paceRef: '实跑 3.79km 果断停跑', steps: ['6°C 寒夜穿强风 2 Pro 碳板鞋慢热身导致胫骨前肌过劳发紧，3.79km 时果断止损停跑（赛后无痛、0 骨膜压痛）', '⚠️ 即日起冬季封存强风 2 Pro，日常全穿特步一体成型 5 代 / 安踏马力 2 Pro！'], note: '第一时间止损保住了整个春季半马周期！' },
      { dow: 4, type: 'rest', title: '🛌 W7 周四胫前肌修复休跑日（0 km · 封存强风2 Pro）', distanceKm: 0, hrZone: '肌肉修复 / 休跑', paceRef: '暂停勾脚尖 1 天', steps: ['彻底休跑 1 天让胫骨前肌发紧完全消退', '温和揉按小腿外侧肌肉 5 分钟（避开硬骨头）+ 轻拉伸，今日暂停靠墙勾脚尖'], note: '明天元旦换穿缓震鞋满血重启！' },
      { dow: 5, type: 'run', title: '🔥 W7-D2 换鞋平地节奏唤醒 7.0km（3km @ 172~182）', distanceKm: 7.0, hrZone: '中段 172~182 bpm', paceRef: '元旦午后 13:00~15:30 · 穿一体成型5代/马力2 Pro', steps: ['选九乡河绿道+仙林大道或羊山湖贴湖平路，严禁再穿强风 2 Pro！', '热身 2.0km(Z2，步频≥170，快收脚跟绝不刻意勾脚尖) + 中段 3.0km 稳控 172~182 bpm + 冷身 2.0km', '若前 2km 小腿前侧有任何紧痛立刻降为纯慢跑或停表'], note: '把平地速度引擎安全、无痛地唤醒！' },
      { dow: 6, type: 'run', title: 'W7-D3 极轻排酸跑 5.0km（≤156）+ 新版防伤力量', distanceKm: 5.0, hrZone: 'Z1~Z2 · ≤156 bpm', paceRef: '穿一体成型 5 代 · 极轻松', steps: ['穿特步一体成型 5 代极轻排酸跑 5.0km（心率 ≤156，步频 ≥170）', '跑后无痛则恢复新版 5 动作防伤力量（靠墙勾脚尖先做 2 组轻量恢复）'], note: '为明天 12K 收官保驾护航！' },
      { dow: 0, type: 'run', title: '🔥 W7-D4 渐进长距离 12.0km（末3k强提168~178）', distanceKm: 12.0, hrZone: 'Z2 + 末3k 168~178', paceRef: '午后 13:30~16:00 · 仙林湖平路环线', steps: ['午后晴干 6°C 跑！推荐仙林大道→仙林湖平路环线，穿马力 2 Pro 或一体成型 5 代', '热身 500m + 主段 8.0km 稳 Z2（步频 ≥170）+ 末段 3.0km 强提 168~178 bpm + 冷身 500m'], note: '全周纯跑 27.8km 完美压低 ACWR 且彻底消隐患，满血进入 W8 10K 定标周！' },
    ],
  },
  {
    week: 8,
    phase: '阶段二 · 减量与平地 10K 终极定标',
    isDeload: true,
    plannedKm: 28.0,
    days: [
      { dow: 1, type: 'rest', title: '减量周 · 深度休跑', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['泡沫轴彻底放松小腿与大腿'], note: '本周从 5 跑回落为 4 跑，周日平地 10K 全力测速一锤定音仙林半马目标（破2 or 冲1:50）！' },
      { dow: 2, type: 'run', title: 'W8-D1 轻松跑 6.0km + 5×18s 加速', distanceKm: 6.0, hrZone: 'Z2 + 5×18s 加速', paceRef: '步频 ≥170 spm', steps: ['轻松跑 6.0km（步频 ≥170）', '5×(18s 轻快加速 + 60s 走休)'], note: '保持神经锋利度。' },
      { dow: 3, type: 'strength', title: '减量防伤力量（2 组）', distanceKm: 0, hrZone: '新版 5 动作减量 2 组', paceRef: '12 分钟', steps: ['新版 5 动作各做 2 组（扶墙提踵/勾脚尖/双腿臀桥/分腿蹲/平板），不做力竭'], note: '让双腿彻底满血。' },
      { dow: 4, type: 'run', title: 'W8-D2 平地阈值唤醒 6.0km（3×3m @ 178~188）', distanceKm: 6.0, hrZone: 'T 178~188 bpm', paceRef: '平地 3×3m @ 5:10~5:35/km', steps: ['平地操场热身 2.0km + 3×(3m @ 178~188 bpm + 2m 慢跑) + 冷身 1.0km'], note: '唤醒快肌纤维但不留疲劳。' },
      { dow: 5, type: 'rest', title: '完全休息', distanceKm: 0, hrZone: '休跑', paceRef: '早睡 ≥8h', steps: ['充足睡眠 + 清淡碳水'], note: '进入超量恢复峰值。' },
      { dow: 6, type: 'run', title: 'W8-D3 赛前抖腿跑 4.0km', distanceKm: 4.0, hrZone: 'Z1~Z2 · ≤155 bpm', paceRef: '步频 ≥170 spm', steps: ['极轻松慢跑 4.0km'], note: '明天检验前 8 周成果！' },
      { dow: 0, type: 'run', title: '🏆 W8-D4 平地 10K 全力摸底测试（总 12.0km：1.5k热身+10K+0.5k冷身）', distanceKm: 12.0, hrZone: '全力均匀推进', paceRef: '热身1.5k + 10K全力测速 + 0.5k放松', steps: ['务必平地操场/河边平路、白天跑！穿比赛碳板（飞影 PB 5.0 或 C202 6 Pro）', '热身 1.5km + 2×15s 加速 → 10.0km 前 3k 稳 5:15~5:30（轻松可稳 5:05~5:15），中段咬住步频 176+，末 2k 放开冲线 → 冷身 500m'], note: '终极裁判日：跑进 50 分锁冲 1:48~1:52，52~54 分锁死首半马稳破 2（1:54~1:59）！' },
    ],
  },
  {
    week: 9,
    phase: '阶段三 · 双质量课（VO2max+T）',
    isDeload: false,
    plannedKm: 42.0,
    days: [
      { dow: 1, type: 'rest', title: '休跑 + 泡沫轴深度恢复', distanceKm: 0, hrZone: '完全休息', paceRef: '早睡 ≥8h', steps: ['10K 测试后充分放松拉伸'], note: '正式切入「周二 VO2max + 周四阈值/半马配速 + 周日长距离 HMP」职业级双质量结构！' },
      { dow: 2, type: 'run', title: 'W9-D1 VO2max 间歇 8.0km（6×600m）', distanceKm: 8.0, hrZone: 'I 192~205 bpm', paceRef: '间歇 4:15~4:25/km', steps: ['热身 2.0km + 2×15s 加速', '6 组：600m @ 4:15~4:25/km + 2分钟慢跑/走休', '放松 1.5km'], note: '尽量选操场或平直路，拉高 VO2max 天花板！' },
      { dow: 3, type: 'run', title: 'W9-D2 恢复跑 5.5km + 新版防伤力量', distanceKm: 5.5, hrZone: 'Z1~Z2 + 新版力量', paceRef: '6:15~6:50 /km', steps: ['极轻松慢跑 5.5km（≤156 bpm）', '新版 5 动作防伤力量 3 组（扶墙提踵/靠墙勾脚尖/双腿臀桥/分腿蹲/平板）'], note: '双质量课之间必须彻底降速恢复。' },
      { dow: 4, type: 'run', title: 'W9-D3 连续阈值跑 9.0km（22分钟 T）', distanceKm: 9.0, hrZone: 'T 179~191 bpm', paceRef: '连续 22m @ 4:50~5:00/km', steps: ['热身 2.0km', '连续 22 分钟阈值巡航（4:50~5:00/km）', '放松 1.5km'], note: '耐乳酸硬仗，保持高步频不塌腰。' },
      { dow: 5, type: 'strength', title: '💪 W9 休跑 + 新版 5 动作防伤力量 3 组', distanceKm: 0, hrZone: '新版防伤力量 3 组', paceRef: '约 15~20 分钟', steps: ['新版 5 动作防伤力量 3 组（扶墙提踵 / 靠墙勾脚尖 / 正常双腿臀桥 / 分腿蹲 / 平板支撑）', '充分拉伸放松，彻底让双腿回血迎接周末背靠背'], note: '高强双质量周护甲绝不能丢！' },
      { dow: 6, type: 'run', title: 'W9-D4 轻松恢复跑 5.5km', distanceKm: 5.5, hrZone: 'Z2 偏低心率', paceRef: '6:10~6:45 /km', steps: ['轻松跑 5.5km'], note: '为明天 14km 蓄力。' },
      { dow: 0, type: 'run', title: 'W9-D5 渐进长距离 14.0km（末4k HMP）', distanceKm: 14.0, hrZone: 'Z2 + 末4k HMP', paceRef: '前9.5k Z2 + 末4k 5:05~5:15/km', steps: ['热身 1.0km + 8.5km 稳态 Z2', '最后 4.0km 提速至半马配速 5:05~5:15/km + 冷身 500m'], note: '体验疲劳腿维持目标半马配速的肌肉记忆。' },
    ],
  },
  {
    week: 10,
    phase: '阶段三 · 半马高强专项',
    isDeload: false,
    plannedKm: 46.5,
    days: [
      { dow: 1, type: 'rest', title: '周一彻底休跑恢复', distanceKm: 0, hrZone: '完全休息 / 拉伸', paceRef: '早睡 ≥8h', steps: ['拉伸放松 + 补足碳水蛋白'], note: '本周长距离拉到 16km 并开始首试能量胶！' },
      { dow: 2, type: 'run', title: 'W10-D1 VO2max 间歇 8.5km（5×800m）', distanceKm: 8.5, hrZone: 'I 192~205 bpm', paceRef: '间歇 4:15~4:25/km', steps: ['热身 2.0km', '5 组：800m @ 4:15~4:25/km + 2分钟慢跑恢复', '放松 1.5km'], note: '经典拉升最大摄氧量王牌课表！' },
      { dow: 3, type: 'run', title: 'W10-D2 恢复跑 6.0km + 新版防伤力量', distanceKm: 6.0, hrZone: 'Z1~Z2 + 新版力量', paceRef: '6:15~6:50 /km', steps: ['极轻松恢复跑 6.0km + 新版 5 动作防伤力量 3 组'], note: '压低心率排酸。' },
      { dow: 4, type: 'run', title: 'W10-D3 半马配速巡航 10.0km（3×2km HMP）', distanceKm: 10.0, hrZone: 'HMP 174~185 bpm', paceRef: '3×2km @ 5:00~5:12/km', steps: ['热身 2.0km', '3 组：2.0km @ 5:00~5:12/km + 2分钟慢跑恢复', '放松 1.5km'], note: '建立半马目标配速的自动巡航节奏。' },
      { dow: 5, type: 'strength', title: '💪 W10 休跑 + 新版 5 动作防伤力量 3 组', distanceKm: 0, hrZone: '新版防伤力量 3 组', paceRef: '约 15~20 分钟', steps: ['新版 5 动作防伤力量 3 组 + 下肢拉伸放松'], note: '双腿满血备战 16km 长跑！' },
      { dow: 6, type: 'run', title: 'W10-D4 轻松恢复跑 6.0km', distanceKm: 6.0, hrZone: 'Z2 偏低心率', paceRef: '6:10~6:45 /km', steps: ['轻松跑 6.0km'], note: '早睡备战 16km。' },
      { dow: 0, type: 'run', title: 'W10-D5 长距离 16.0km（末4k HMP + 试胶）', distanceKm: 16.0, hrZone: 'Z2 + 末4k HMP', paceRef: '前11.5k Z2 + 末4k 5:05~5:15/km', steps: ['前 11.5km Z2（7km 实测吃 1 支能量胶配水）', '最后 4.0km 提至半马配速 + 冷身 500m'], note: '核对肠胃耐受与补水节奏。' },
    ],
  },
  {
    week: 11,
    phase: '阶段三 · 首破50K高压周',
    isDeload: false,
    plannedKm: 50.0,
    days: [
      { dow: 1, type: 'rest', title: '休跑 + 深度拉伸恢复', distanceKm: 0, hrZone: '完全休息', paceRef: '早睡 ≥8h', steps: ['泡沫轴放松 + 监测晨起静息心率'], note: '首次冲击 50km 周跑量！任何单侧痛 ≥3/10 或 RHR ≥58 立刻降级。' },
      { dow: 2, type: 'run', title: 'W11-D1 VO2max 间歇 9.0km（4×1000m）', distanceKm: 9.0, hrZone: 'I 192~205 bpm', paceRef: '间歇 4:20~4:30/km', steps: ['热身 2.0km', '4 组：1000m @ 4:20~4:30/km + 2分30秒慢跑恢复', '放松 1.5km'], note: '千米间歇核心硬课，每组均匀不掉速！' },
      { dow: 3, type: 'run', title: 'W11-D2 恢复跑 6.0km + 新版防伤力量', distanceKm: 6.0, hrZone: 'Z1~Z2 + 新版力量', paceRef: '6:15~6:50 /km', steps: ['极轻松恢复跑 6.0km + 新版 5 动作防伤力量 3 组'], note: '绝不与间歇抢恢复。' },
      { dow: 4, type: 'run', title: 'W11-D3 半马配速专项 11.0km（2×3.5km）', distanceKm: 11.0, hrZone: 'HMP 174~185 bpm', paceRef: '2×3.5km @ 5:00~5:12/km', steps: ['热身 2.0km', '2 组：3.5km @ 5:00~5:12/km + 3分钟慢跑恢复', '放松 1.5km'], note: '模拟半马中段连续巡航强度。' },
      { dow: 5, type: 'strength', title: '💪 W11 休跑 + 新版 5 动作防伤力量 3 组', distanceKm: 0, hrZone: '新版防伤力量 3 组', paceRef: '约 15~20 分钟', steps: ['新版 5 动作防伤力量 3 组 + 泡沫轴放松小腿大腿'], note: '稳住膝踝关节，彻底防伤！' },
      { dow: 6, type: 'run', title: 'W11-D4 轻松恢复跑 6.0km', distanceKm: 6.0, hrZone: 'Z2 偏低心率', paceRef: '6:10~6:45 /km', steps: ['轻松跑 6.0km'], note: '留足体力明天 18km。' },
      { dow: 0, type: 'run', title: 'W11-D5 长距离 18.0km（末5k HMP + 补给）', distanceKm: 18.0, hrZone: 'Z2 + 末5k HMP', paceRef: '前12.5k Z2 + 末5k 5:05~5:15/km', steps: ['前 12.5km Z2（7km、13km 演练补胶+盐丸+水）', '最后 5.0km 提至半马配速 + 冷身 500m'], note: '首破 50km 周量达成！下周春节周减量消化。' },
    ],
  },
  {
    week: 12,
    phase: '阶段三 · 春节减量周',
    isDeload: true,
    plannedKm: 34.0,
    days: [
      { dow: 1, type: 'rest', title: '春节减量周 · 深度休跑', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['泡沫轴全身放松'], note: '主动减量 32% 消化 50km 负荷，同时兼顾 2/6 大年初一过年！' },
      { dow: 2, type: 'run', title: 'W12-D1 轻松跑 7.0km + 5×18s 加速', distanceKm: 7.0, hrZone: 'Z2 + 5×18s 加速', paceRef: '5:55~6:35 /km', steps: ['轻松跑 7.0km', '5×(18s 加速 + 60s 走休)'], note: '保持脚感轻快。' },
      { dow: 3, type: 'strength', title: '💪 W12 春节周减量防伤力量（2 组）', distanceKm: 0, hrZone: '新版力量 2 组', paceRef: '12 分钟', steps: ['新版 5 动作减量 2 组（不做力竭）+ 拉伸放松'], note: '保状态不堆疲劳。' },
      { dow: 4, type: 'run', title: 'W12-D2 阈值保状态 9.0km（2×10m T）', distanceKm: 9.0, hrZone: 'T 179~191 bpm', paceRef: '2×10m @ 4:55/km', steps: ['热身 2.0km + 2×(10m @ 4:55/km + 2m 慢跑) + 放松 1.5km'], note: '保持高阈值引擎不降温。' },
      { dow: 5, type: 'rest', title: '除夕休跑陪伴', distanceKm: 0, hrZone: '完全休息', paceRef: '别熬夜暴食', steps: ['放松拉伸，清淡均衡饮食'], note: '蓄力迎战下周终极峰值周。' },
      { dow: 6, type: 'run', title: 'W12-D3 大年初一轻松跑 6.0km', distanceKm: 6.0, hrZone: 'Z2 轻松跑', paceRef: '6:05~6:40 /km', steps: ['大年初一轻松跑 6.0km'], note: '新年第一跑，平安提速！' },
      { dow: 0, type: 'run', title: 'W12-D4 减量轻松长跑 12.0km', distanceKm: 12.0, hrZone: 'Z2 轻松有氧', paceRef: '6:00~6:35 /km', steps: ['轻松跑 12.0km'], note: '恢复满格，准备下周 54km 终极巅峰！' },
    ],
  },
  {
    week: 13,
    phase: '阶段四 · 54K终极巅峰周',
    isDeload: false,
    plannedKm: 54.0,
    days: [
      { dow: 1, type: 'rest', title: '巅峰周 · 周一休跑蓄力', distanceKm: 0, hrZone: '完全休息', paceRef: '早睡 ≥8h', steps: ['拉伸放松，检查小腿骨膜与跟腱状态'], note: '半马周期最高峰（54km + 20km 实战彩排），挺过这周半马胜券在握！' },
      { dow: 2, type: 'run', title: 'W13-D1 VO2max 巅峰 9.0km（5×1000m）', distanceKm: 9.0, hrZone: 'I 192~205 bpm', paceRef: '5×1000m @ 4:20~4:30/km', steps: ['热身 2.0km', '5 组：1000m @ 4:20~4:30/km + 2分30秒慢跑恢复', '放松 1.5km'], note: '赛前最后一次最高摄氧量拔高！' },
      { dow: 3, type: 'run', title: 'W13-D2 恢复跑 6.5km + 新版防伤力量', distanceKm: 6.5, hrZone: 'Z1~Z2 + 新版力量', paceRef: '6:15~6:50 /km', steps: ['极轻松恢复跑 6.5km + 新版 5 动作防伤力量 3 组'], note: '彻底排酸。' },
      { dow: 4, type: 'run', title: 'W13-D3 半马配速终极模拟 12.0km（连8k HMP）', distanceKm: 12.0, hrZone: 'HMP 174~185 bpm', paceRef: '连续 8km @ 5:00~5:12/km', steps: ['热身 2.0km', '连续 8.0km 稳态半马配速', '放松 2.0km'], note: '核心验证课：稳住心率不飙升即宣告稳稳达标！' },
      { dow: 5, type: 'strength', title: '💪 W13 巅峰周轻量防伤力量（2 组）', distanceKm: 0, hrZone: '新版力量 2 组', paceRef: '12 分钟', steps: ['新版 5 动作减量 2 组 + 深度拉伸放松'], note: '早睡准备周日 20km 终极彩排！' },
      { dow: 6, type: 'run', title: 'W13-D4 轻松恢复跑 6.5km', distanceKm: 6.5, hrZone: 'Z2 偏低心率', paceRef: '6:10~6:45 /km', steps: ['轻松跑 6.5km'], note: '提前备好明天比赛服、战靴、能量胶与盐丸。' },
      { dow: 0, type: 'run', title: 'W13-D5 终极实战彩排 20.0km（末6k HMP）', distanceKm: 20.0, hrZone: 'Z2 + 末6k HMP', paceRef: '前13.5k Z2 + 末6k 5:05~5:15/km', steps: ['全套参赛装备上场，7km / 14km 实测补胶+水', '前 13.5km 稳在 Z2', '最后 6.0km 切入半马目标配速强力收官 + 冷身 500m'], note: '完成 20km 终极演练，正式进入 2 周减量收口！' },
    ],
  },
  {
    week: 14,
    phase: '阶段四 · Taper 锋利减量',
    isDeload: true,
    plannedKm: 36.0,
    days: [
      { dow: 1, type: 'rest', title: 'Taper 周 · 休跑恢复', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['20km 后彻底拉伸与泡沫轴放松'], note: '跑量降 33% 但保留短距高速刺激，把状态推向巅峰！' },
      { dow: 2, type: 'run', title: 'W14-D1 锋利唤醒 8.0km（4×1000m T）', distanceKm: 8.0, hrZone: 'T 179~188 bpm', paceRef: '4×1000m @ 4:45~4:55/km', steps: ['热身 2.0km + 4×(1000m @ 4:50/km + 2m 慢跑) + 放松 1.5km'], note: '跑出轻盈锐利感。' },
      { dow: 3, type: 'strength', title: '极轻量核心激活（减量 2 组）', distanceKm: 0, hrZone: '减量 2 组', paceRef: '12 分钟', steps: ['正常双腿臀桥 2×15 + 平板支撑 2×45s + 拉伸（禁止力竭腿）'], note: '保护腿部弹性。' },
      { dow: 4, type: 'run', title: 'W14-D2 半马配速锁感 9.0km（连5k HMP）', distanceKm: 9.0, hrZone: 'HMP 锁感', paceRef: '连续 5km @ 5:05/km', steps: ['热身 2.0km + 连续 5.0km @ 5:05/km + 放松 2.0km'], note: '把 5:05/km 刻进肌肉记忆。' },
      { dow: 5, type: 'rest', title: '完全休息', distanceKm: 0, hrZone: '休息', paceRef: '早睡', steps: ['放松拉伸'], note: '恢复超量体能。' },
      { dow: 6, type: 'run', title: 'W14-D3 轻松恢复跑 6.0km', distanceKm: 6.0, hrZone: 'Z2 轻松有氧', paceRef: '6:05~6:40 /km', steps: ['轻松跑 6.0km'], note: '感觉双腿像装了弹簧就对了。' },
      { dow: 0, type: 'run', title: 'W14-D4 赛前一周轻松长跑 13.0km', distanceKm: 13.0, hrZone: 'Z2 轻松有氧', paceRef: '6:00~6:35 /km', steps: ['轻松跑 13.0km'], note: '绝不临时加量，把状态留给下周日！' },
    ],
  },
  {
    week: 15,
    phase: '阶段四 · 南京仙林半马比赛周',
    isDeload: true,
    plannedKm: 36.1,
    days: [
      { dow: 1, type: 'rest', title: '赛周休跑 · 查装备天气', distanceKm: 0, hrZone: '休息', paceRef: '准备日', steps: ['用「穿搭衣柜」核对 2/28 南京晨温与参赛装备', '严禁尝试任何新鞋新袜新补给'], note: '比赛周睡眠是第一战斗力！' },
      { dow: 2, type: 'run', title: 'W15-D1 赛周轻松跑 + 5×15s 唤醒', distanceKm: 6.5, hrZone: 'Z2 + 5×15s 唤醒', paceRef: '6:00~6:35 /km', steps: ['轻松跑 6.5km', '5×(15s 轻快加速 + 60s 走休)'], note: '保持神经兴奋。' },
      { dow: 3, type: 'rest', title: '停力量休跑 · 开始碳水储备', distanceKm: 0, hrZone: '蓄能', paceRef: '8 小时+ 睡眠', steps: ['停止一切下肢力量，增加易消化主食碳水'], note: '排空所有肌肉微损伤。' },
      { dow: 4, type: 'run', title: 'W15-D2 赛前踩配速 5.0km（含2km HMP）', distanceKm: 5.0, hrZone: 'Z1 + 2km @ 5:05', paceRef: '含 2km @ 5:05/km', steps: ['热身 2.0km + 2.0km @ 5:05/km + 冷身 1.0km'], note: '最后一次感受 5:05/km 的游刃有余。' },
      { dow: 5, type: 'rest', title: '碳水加载 · 静养少走动', distanceKm: 0, hrZone: '休息', paceRef: '早睡', steps: ['避免暴走，晚餐清淡高碳水，补充水分与电解质'], note: '周五晚的睡眠最关键！' },
      { dow: 6, type: 'run', title: 'W15-D3 赛前抖腿跑 3.5km', distanceKm: 3.5, hrZone: 'Z1~Z2 极轻松', paceRef: '6:15~6:45 /km', steps: ['领参赛包，穿全套参赛战靴抖腿慢跑 3.5km', '备好号码布、3 支能量胶、盐丸、满电华为手表'], note: '早早躺下，迎接明早的高光时刻！' },
      { dow: 0, type: 'run', title: '🏆 2027 南京仙林半程马拉松（21.1km）', distanceKm: 21.1, hrZone: '高强冲刺目标 1:45~1:52（负劈）', paceRef: '前5k 5:15~5:20 → 中段 5:05~5:12 → 末段冲至 4:50~5:02', steps: ['开跑前 15 分钟吃半支能量胶喝两口水', '0~5km 冷静压配速 5:15~5:20/km（绝不盲目跟冲）', '6~15km 锁死巡航 5:05~5:12/km（7km、14km 各补 1 支胶+水）', '16~21.1km 全力释放，提速至 4:50~5:02/km 强力冲线！'], note: '用 15 周科学拉满的储备兑现 1:45~1:52 强力首半马！' },
    ],
  },
];

export const FULL_MARATHON_ROADMAP = [
  {
    code: 'M1',
    period: '2027年3月（W16–W18 · 3周）',
    title: '半马后恢复与过渡期',
    targetKm: '18 → 35 km/周',
    longRun: '8 ~ 14 km',
    focus: '仙林半马后首周彻底休跑/散步，第2-3周恢复鱼雷6公路车 Z2 排酸骑行与 4-5 跑+进阶力量，确保无隐性劳损再开启高强堆量。',
  },
  {
    code: 'M2',
    period: '2027年4–6月（W19–W30 · 12周）',
    title: '高速有氧扩容与半马冲 1:38~1:43',
    targetKm: '42 → 62 km/周（5-6跑/周）',
    longRun: '16 ~ 22 km',
    focus: '双质量跑步 + 每周 1~2 次鱼雷6公路车 Z2 45~60m 零冲击叠量，5-6月再跑一场半马或测试赛把速度储备推到 1:40 左右。',
  },
  {
    code: 'M3',
    period: '2027年7–8月（W31–W36 · 6周）',
    title: '南京盛夏耐热高容量稳态期',
    targetKm: '50 → 58 km/周（晨/夜跑+晨骑）',
    longRun: '18 ~ 22 km',
    focus: '避开南京高温全改清晨或 21:00 后跑，外加清晨鱼雷6公路车 Z2 散热排酸，严守心率区间高补液防热疲劳。',
  },
  {
    code: 'M4',
    period: '2027年9–11月（W37–W48 · 12周）',
    title: '全马巅峰冲刺（42.195km · 目标 3:35~3:50）',
    targetKm: '58 → 80 km/周（含3周Taper）',
    longRun: '26 → 30 → 32~34 km（末10-14k MP 5:10~5:25）',
    focus: '完成 3 次 30~34 km 超长距离与马配速专项，辅以轻齿比鱼雷6恢复骑加速排酸，11 月秋季全马强势破 4 冲 3:40！',
  },
];

export function generatePlanSchedule(startDate = '2026-11-18') {
  // Week 1 starts on startDate (default Wed 2026-11-18, 5 days Wed..Sun)
  // Find the Monday following Week 1's Sunday so Weeks 2-12 align neatly Mon..Sun
  const [y, m, d] = startDate.split('-').map(Number);
  const startDt = new Date(y, m - 1, d);
  const startDow = startDt.getDay(); // 0=Sun..6=Sat
  const daysToNextMon = startDow === 1 ? 7 : ((8 - startDow) % 7) || 7;
  const week2Monday = addDays(startDate, daysToNextMon);

  const weeks = [];
  const dayMap = {};

  for (const spec of WEEK_SPECS) {
    const weekDays = [];
    if (spec.week === 1) {
      for (const item of spec.days) {
        const date = addDays(startDate, item.offset);
        const dayObj = {
          ...item,
          date,
          week: spec.week,
          phase: spec.phase,
          isDeload: spec.isDeload,
        };
        weekDays.push(dayObj);
        dayMap[date] = dayObj;
      }
    } else {
      const mondayOfWeek = addDays(week2Monday, (spec.week - 2) * 7);
      for (const item of spec.days) {
        const offsetFromMon = item.dow === 0 ? 6 : item.dow - 1;
        const date = addDays(mondayOfWeek, offsetFromMon);
        const dayObj = {
          ...item,
          date,
          week: spec.week,
          phase: spec.phase,
          isDeload: spec.isDeload,
        };
        weekDays.push(dayObj);
        dayMap[date] = dayObj;
      }
    }
    weeks.push({
      week: spec.week,
      phase: spec.phase,
      isDeload: spec.isDeload,
      plannedKm: spec.plannedKm,
      startDate: weekDays[0].date,
      endDate: weekDays[weekDays.length - 1].date,
      days: weekDays,
    });
  }

  return { weeks, dayMap };
}

// Initial seed records from already-completed real runs (user can overwrite via live sync or edit)
export const INITIAL_CHECKINS = {
  '2026-11-18': {
    completed: true,
    actualKm: 5.02,
    durationMin: 40,
    avgHr: 149,
    paceText: '7:58 /km',
    rpe: 2,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：前后半程心率 149.3 → 149.6 bpm，极稳！',
    source: 'icu',
    updatedAt: '2026-11-18T22:45:00',
  },
  '2026-11-20': {
    completed: true,
    actualKm: 3.65,
    durationMin: 32,
    avgHr: 149,
    paceText: '8:48 /km',
    rpe: 3,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：距离控制非常标准（计划 3.5km）。',
    source: 'icu',
    updatedAt: '2026-11-20T21:55:00',
  },
  '2026-11-22': {
    completed: true,
    actualKm: 5.01,
    durationMin: 43,
    avgHr: 150,
    paceText: '跑段均心率 147~153',
    rpe: 3,
    pain: 1,
    notes: '起跑前几百米脚腕前侧发痛，休息热开后不痛、跑后无感（已调周二为 600m 加长热身纯轻松跑）。',
    source: 'icu',
    updatedAt: '2026-11-22T22:25:00',
  },
  '2026-11-25': {
    completed: true,
    actualKm: 3.53,
    durationMin: 33,
    avgHr: 151,
    paceText: '9:20 /km',
    rpe: 3,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：W2-D1 护踝加长热身跑 3.53km（均心率 151 bpm）。',
    source: 'icu',
    updatedAt: '2026-11-25T21:50:00',
  },
  '2026-11-27': {
    completed: true,
    actualKm: 4.0,
    durationMin: 34,
    avgHr: 152,
    paceText: '8:24 /km',
    rpe: 3,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：W2-D2 轻松有氧跑 4.00km（均心率 152 bpm）。',
    source: 'icu',
    updatedAt: '2026-11-27T21:30:00',
  },
  '2026-11-29': {
    completed: true,
    actualKm: 5.81,
    durationMin: 52,
    avgHr: 148,
    paceText: '8:58 /km',
    rpe: 3,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：W2-D3 轻松长跑 5.51km + 热身 0.30km，均心率 148 bpm 创最佳！',
    source: 'icu',
    updatedAt: '2026-11-29T22:15:00',
  },
  '2026-12-01': {
    completed: true,
    actualKm: 4.01,
    durationMin: 35,
    avgHr: 150,
    paceText: '8:44 /km',
    rpe: 2,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：W3-D1 纯轻松保护跑 4.01km（步频 160 spm）。',
    source: 'icu',
    updatedAt: '2026-12-01T21:50:00',
  },
  '2026-12-03': {
    completed: true,
    actualKm: 10.39,
    durationMin: 78,
    avgHr: 167,
    paceText: '7:31 /km',
    rpe: 4,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：🎯 仙马拿证 ① 10.01km（1:15:13）+ 热身 0.38km，步频 168 spm！',
    source: 'icu',
    updatedAt: '2026-12-03T22:10:00',
  },
  '2026-12-07': {
    completed: true,
    actualKm: 3.66,
    durationMin: 28,
    avgHr: 162,
    paceText: '7:44 /km',
    rpe: 3,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：W4-D1 提前排酸跑 3.66km（步频 163 spm）。',
    source: 'icu',
    updatedAt: '2026-12-07T19:45:00',
  },
  '2026-12-10': {
    completed: true,
    actualKm: 10.02,
    durationMin: 82,
    avgHr: 164,
    paceText: '8:09 /km',
    rpe: 4,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：🎯 仙马拿证 ② 10.02km（1:21:36，步频 169 spm），已提交仙马预报名！',
    source: 'icu',
    updatedAt: '2026-12-10T22:05:00',
  },
  '2026-12-16': {
    completed: true,
    actualKm: 4.86,
    durationMin: 38,
    avgHr: 167,
    paceText: '7:44 /km',
    rpe: 3,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：W5-D1 温和重启跑 4.86km（步频 166 spm）。',
    source: 'icu',
    updatedAt: '2026-12-16T21:35:00',
  },
  '2026-12-17': {
    completed: true,
    actualKm: 6.0,
    durationMin: 49,
    avgHr: 157,
    paceText: '8:11 /km',
    rpe: 3,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：W5-D2 抢晴稳态有氧 6.00km（均心率 157，步频 163 spm）。',
    source: 'icu',
    updatedAt: '2026-12-17T22:10:00',
  },
  '2026-12-20': {
    completed: true,
    actualKm: 4.66,
    durationMin: 41,
    avgHr: 163,
    paceText: '8:45 /km',
    rpe: 3,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：W5-D3 暴雪后重启跑 4.66km。',
    source: 'icu',
    updatedAt: '2026-12-20T21:50:00',
  },
  '2026-12-22': {
    completed: true,
    actualKm: 5.9,
    durationMin: 49,
    avgHr: 166,
    paceText: '8:17 /km',
    rpe: 3,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：W6-D1 轻松有氧跑 5.90km（睡眠偏短取消缓坡）。',
    source: 'icu',
    updatedAt: '2026-12-22T22:40:00',
  },
  '2026-12-23': {
    completed: true,
    actualKm: 6.88,
    durationMin: 51,
    avgHr: 187,
    paceText: '主段 6:48 /km',
    rpe: 4,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：🔥 W6-D2 乳酸阈值硬课 6.88km（热身 1.72k + 主段 3.61k @ 187 bpm + 冷身 1.55k）。',
    source: 'icu',
    updatedAt: '2026-12-23T21:40:00',
  },
  '2026-12-25': {
    completed: true,
    actualKm: 5.51,
    durationMin: 46,
    avgHr: 163,
    paceText: '8:17 /km',
    rpe: 3,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：W6-D3 稳态有氧 5.51km（步频 169 spm）。',
    source: 'icu',
    updatedAt: '2026-12-25T21:35:00',
  },
  '2026-12-26': {
    completed: true,
    actualKm: 7.2,
    durationMin: 60,
    avgHr: 159,
    paceText: '8:16 /km',
    rpe: 3,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：W6-D4 节奏稳态跑 7.20km（步频 171 spm，均心率 159，负解耦 -5.7%！）。',
    source: 'icu',
    updatedAt: '2026-12-26T21:45:00',
  },
  '2026-12-27': {
    completed: true,
    actualKm: 10.0,
    durationMin: 84,
    avgHr: 164,
    paceText: '8:24 /km（末2.5k 6:57）',
    rpe: 3,
    pain: 0,
    notes: 'HUAWEI WATCH FIT 5 同步：🔥 W6-D5 收官 10.00km（一体成型 5 代，Z2 主段 0% 解耦，末 2.5k 176bpm / 178spm，双腿微酸 0 痛感！）。',
    source: 'icu',
    updatedAt: '2026-12-27T23:05:00',
  },
};
