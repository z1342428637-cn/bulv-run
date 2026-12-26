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
    phase: '阶段一 · 躲雨抢跑拿证 ① 周',
    isDeload: false,
    plannedKm: 17.6,
    days: [
      { dow: 1, type: 'rest', title: '周一休跑恢复', distanceKm: 0, hrZone: '休息 / 拉伸', paceRef: '恢复日', steps: ['拉伸放松 + 充足睡眠'], note: '第3周叠加零冲击公路车，并趁 12-05 干爽日提前抢跑首场 10K 躲开周日暴雨。' },
      { dow: 2, type: 'run', title: 'W3-D1 轻松跑（睡眠<6h取消加速）', distanceKm: 4.0, hrZone: 'Z2 · 147~163 bpm', paceRef: '6:00~6:45 /km', steps: ['轻松跑 3.5~4.0km（Z2 147~163 bpm）', '若前晚睡眠 ≥6h 加跑 4×(18s 加速 + 60s 走休)；睡眠 <6h 严禁加速'], note: '12-01 已完成纯轻松保护跑（均心率 150）。' },
      { dow: 3, type: 'strength', title: '进阶防伤力量 + 鱼雷6公路车 40m（下雨勿路骑）', distanceKm: 0, hrZone: '单腿力量 + 🚴 142~156 bpm', paceRef: '55 分钟总时长', steps: ['先做 15m 进阶单腿力量：单腿离心提踵 3×15 / 靠墙勾脚尖 3×20 / 单腿臀桥 3×12/侧 / 保加利亚蹲 3×10/侧 / 平板 3×60s', '若 16:00 前未下雨可骑鱼雷 6 平路 40m（142~156 bpm，下车拉 3m 髋）；下雨严禁路骑，明天 12-03 全天干爽可补骑', '⏰ 12-02 10:00 仙林半马开启预报名（12-18 截止），需攒 2 次 10K 完赛证明'], note: '雨天公路车绝不硬上路，安全第一。' },
      { dow: 4, type: 'run', title: 'W3-D2 轻松跑 3.5km（全天干爽，留力周六10K）', distanceKm: 3.5, hrZone: 'Z2 · 147~163 bpm', paceRef: '6:10~6:50 /km', steps: ['12-03 全天 0mm 干爽！热身 300m + 主段 2.9km（Z2）+ 冷身 300m', '取消缓坡短冲，为周六 12-05 首场 10K 留足腿力；如周三下雨未骑车，今天白天可顺手骑鱼雷 6 35m'], note: '宁轻勿重，严防赛前堆疲劳。' },
      { dow: 5, type: 'strength', title: '轻核心拉伸 + 可选鱼雷6白天极轻30m（为周六10K蓄能）', distanceKm: 0, hrZone: '轻核心 / 🚴 142~152 bpm', paceRef: '10~40 分钟', steps: ['12-04 白天 06:00–20:00 干爽（21 点后有雨勿夜骑）', '仅做 10m 核心平板 + 轻拉伸（暂免重下肢提踵/深蹲，留新鲜大腿给明天 10K）；精力充沛可白天极轻平路骑 30m 排酸'], note: '提前确认第 1 场线上 10K 已报名，检查手表/APP 记录权限。' },
      { dow: 6, type: 'run', title: '🎯 W3-D3 仙马拿证 ①：周六干爽抢跑 10K（10.1km）', distanceKm: 10.1, hrZone: 'Z2 保护 · ≤163 bpm', paceRef: '6:30~7:05 /km（绝不拼速）', steps: ['🌟 12-05 白天 09:00–20:00 无雨温暖，选 09:30–11:00 或 15:30–17:30 抢跑躲开周日 25.5mm 雷雨！', '⚠️ 先在线上赛 APP 报完名再开跑，单次连续记录不点暂停，跑满 10.15km 防缩水，每 3.5km 可快走 30s 降心率', '穿已磨合的强风SE / 一体成型5代 / 马力2 Pro（勿穿刚拆封新鞋直接上 10K）'], note: '核心目标：干爽无伤拿下第 1 张 10K 证书！跑完立刻拉伸放松小腿。' },
      { dow: 0, type: 'rest', title: '🌧️ 暴雨休跑恢复日（已于周六抢跑完首场10K）', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['预报周日 25.5mm 雷阵雨，在家安心休跑躲雨 + 泡沫轴放松小腿大腿', '核查第 1 张 10K 电子完赛证书（含姓名/日期/10km）'], note: '周日+周一连休两天完美躲暴雨并彻底消化首场 10K 负荷！' },
    ],
  },
  {
    week: 4,
    phase: '阶段一 · 抢跑拿证 ② + 提交仙马预报名周',
    isDeload: true,
    plannedKm: 17.3,
    days: [
      { dow: 1, type: 'run', title: 'W4-D1 提前排酸跑 3.7km（已完成）', distanceKm: 3.7, hrZone: 'Z2 · 162 bpm', paceRef: '7:44 /km', steps: ['12-07 晚已完成 3.66km 排酸跑（步频 163 spm，Load 28）', '当天总步数近 2 万步，跑后充分拉伸小腿早睡'], note: '已把原定周二排酸跑提前兑现，明天湿冷雨天直接休跑！' },
      { dow: 2, type: 'rest', title: '🛌 休跑恢复（12-07 已提前跑完排酸）', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['周二湿冷小雨 5~9°C 彻底休跑，消化近 2 万步疲劳', '泡沫轴轻滚小腿与股四头肌'], note: '早睡补觉，让静息心率稳步回落至 51~53 bpm。' },
      { dow: 3, type: 'strength', title: '室内减量防伤力量 15m（3~6°C 小雨勿路骑）', distanceKm: 0, hrZone: '减量 2 组 + 室内核心', paceRef: '15~30 分钟', steps: ['力量页切减量 2 组防伤力量（离心提踵/勾脚尖/臀桥/分腿蹲/平板）', '预报周三湿冷小雨 2.3mm：严禁鱼雷 6 路骑，可室内拉伸或动感单车 25m 替代'], note: '零淋雨、零摔车风险，稳守下肢刚性。' },
      { dow: 4, type: 'run', title: 'W4-D2 轻松跑 3.5km（全天干爽，压心率≤156）', distanceKm: 3.5, hrZone: 'Z2 下沿 · ≤156 bpm', paceRef: '7:40~8:30 /km', steps: ['周四全天几乎无雨（0.1mm，2~8°C），穿一体成型 5 代/强风 SE 轻松跑 3.5km', '全程压心率 ≤156 bpm，不加缓坡短冲，留力周六第 2 场 10K'], note: '保持轻快高步频（165+ spm）。' },
      { dow: 5, type: 'rest', title: '彻底休跑蓄能 + 报好第 2 场线上 10K', distanceKm: 0, hrZone: '完全休息', paceRef: '早睡 ≥8h', steps: ['周五干爽（0mm）但彻底休跑留足腿力，早睡补觉 ≥8h', '提前在线上赛 APP 报好第 2 场 10K 赛事，检查手表/APP 记录权限'], note: '满电迎接周六本周最暖日拿下第 2 张 10K 证！' },
      { dow: 6, type: 'run', title: '🎯 W4-D3 仙马拿证 ②：周六最暖日抢跑 10K（10.1km）', distanceKm: 10.1, hrZone: 'Z2 保护 · ≤163 bpm', paceRef: '7:30~8:30 /km（绝不拼速）', steps: ['🌟 12-12 是本周最暖且基本无雨日（3~12.1°C，0.3mm），完美躲开周日 19.8mm 大雨！', '⚠️ 先在线上赛 APP 报好名再开跑，单次连续记录勿点暂停，跑满 10.15~10.20km 防缩水（穿一体成型 5 代 / 强风 SE / 马力 2 Pro）', '距离 12-03 首场已隔整整 9 天，跑完立刻拉伸补水'], note: '拿下第 2 张 10K 证书，明天在家躲大雨直接提交仙马预报名！' },
      { dow: 0, type: 'rest', title: '🌧️ 大雨休跑（19.8mm）+ 📮 提交仙马预报名！', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['周日预报 19.8mm 中到大雨，在家安心休跑 + 泡沫轴放松小腿', '📮 核对两张 10K 证书（姓名/日期/≥10km）并提交 2027 仙林半马预报名（提前 5 天稳赶 12-18 截止！）'], note: '两张 10K 拿证 + 报名全搞定，下周正式开启 W5 五跑节奏！' },
    ],
  },
  {
    week: 5,
    phase: '阶段二 · 5跑升级与变速',
    isDeload: false,
    plannedKm: 27.0,
    days: [
      { dow: 1, type: 'rest', title: '休跑 + 可选鱼雷6轻松骑 40m', distanceKm: 0, hrZone: '休息 / 🚴 142~156', paceRef: '恢复日', steps: ['拉伸放松，精力充沛可骑鱼雷 6 平路 40m（小盘高踏频、下车拉髋）'], note: '正式升级每周 5 跑！严守睡眠 ≥7.5h 铁律。' },
      { dow: 2, type: 'run', title: 'W5-D1 轻松跑 + 5×18s 加速', distanceKm: 5.0, hrZone: 'Z2 + 5×18s 加速', paceRef: '5:55~6:35 /km', steps: ['轻松跑 5.0km（Z2）', '5×(18s 轻快加速 + 60s 走休)'], note: '步频轻盈紧凑。' },
      { dow: 3, type: 'run', title: 'W5-D2 极轻松有氧 3.5km + 进阶力量', distanceKm: 3.5, hrZone: 'Z1~Z2 + 单腿进阶力量', paceRef: '6:15~6:50 /km', steps: ['极轻松慢跑 3.5km（心率压在 ≤156 bpm）', '跑后完成进阶防伤力量 3 组'], note: '首次体验周三加跑，全程以放松促循环为主。' },
      { dow: 4, type: 'run', title: 'W5-D3 法特莱克变速 6.0km（8×1m快/90s慢）', distanceKm: 6.0, hrZone: 'Z2 + 8×1m @ 4:50', paceRef: '快段 4:45~4:55/km', steps: ['热身 1.5km 慢跑', '8 组：1分钟快跑(4:50/km) + 90秒慢跑恢复', '放松 1.0km'], note: '睡眠 <6h 或静息心率 ≥58 时自动降级为轻松跑。' },
      { dow: 5, type: 'strength', title: '进阶防伤力量 + 鱼雷6公路车 Z2 45m', distanceKm: 0, hrZone: '单腿力量 + 🚴 142~156', paceRef: '60 分钟', steps: ['进阶下肢力量 3 组', '鱼雷 6 平路 Z2 骑行 45m（小盘 85~95 rpm，下车拉髋 3 分钟，护膝防风）'], note: '为周末背靠背蓄满有氧底座。' },
      { dow: 6, type: 'run', title: 'W5-D4 轻松恢复跑 4.0km', distanceKm: 4.0, hrZone: 'Z2 · 147~158 bpm', paceRef: '6:10~6:45 /km', steps: ['全程轻松跑 4.0km'], note: '给明天长跑留力。' },
      { dow: 0, type: 'run', title: 'W5-D5 轻松长跑 8.5km', distanceKm: 8.5, hrZone: 'Z2 · 147~163 bpm', paceRef: '6:00~6:40 /km', steps: ['热身 500m + 主段 7.5km Z2 + 冷身 500m'], note: '平稳完成首次 5 跑周！' },
    ],
  },
  {
    week: 6,
    phase: '阶段二 · 阈值解锁与首破10K',
    isDeload: false,
    plannedKm: 32.5,
    days: [
      { dow: 1, type: 'rest', title: '休跑 + 可选鱼雷6轻松骑 45m', distanceKm: 0, hrZone: '休息 / 🚴 142~156', paceRef: '恢复日', steps: ['小腿拉伸与泡沫轴放松，精力好可骑鱼雷 6 平路 Z2 45m'], note: '本周四正式开启 4:55/km 阈值巡航，周日首破 10K！' },
      { dow: 2, type: 'run', title: 'W6-D1 轻松跑 + 6×12s 缓坡短冲', distanceKm: 6.0, hrZone: 'Z2 + 6×12s 缓坡', paceRef: '5:55~6:35 /km', steps: ['轻松跑 6.0km（Z2）', '6×(12s 缓坡爆发短冲 + 90s 慢走)'], note: '强化臀部蹬伸与跑姿刚性。' },
      { dow: 3, type: 'run', title: 'W6-D2 轻松有氧 4.5km + 进阶力量', distanceKm: 4.5, hrZone: 'Z1~Z2 + 单腿进阶力量', paceRef: '6:15~6:50 /km', steps: ['轻松跑 4.5km（≤156 bpm）', '进阶下肢防伤力量 3 组'], note: '保持膝踝稳定。' },
      { dow: 4, type: 'run', title: 'W6-D3 阈值巡航 7.5km（4×5m T）', distanceKm: 7.5, hrZone: 'T 179~191 bpm', paceRef: '阈值 4:50~5:05/km', steps: ['热身 1.8km', '4 组：5分钟阈值跑(4:50~5:05/km) + 90秒慢跑恢复', '放松 1.0km'], note: '节奏均匀，别把第 1 组冲成 4:25/km 爆掉！' },
      { dow: 5, type: 'strength', title: '进阶防伤力量 + 鱼雷6公路车 Z2 50m', distanceKm: 0, hrZone: '单腿力量 + 🚴 142~156', paceRef: '65 分钟', steps: ['进阶力量 3 组 + 鱼雷 6 平路 Z2 50 分钟（小盘 85~95 rpm，下车拉髋 3 分钟）'], note: '排酸同时堆高心肺容量。' },
      { dow: 6, type: 'run', title: 'W6-D4 轻松恢复跑 4.5km', distanceKm: 4.5, hrZone: 'Z2 · 147~158 bpm', paceRef: '6:10~6:45 /km', steps: ['全程轻松跑 4.5km'], note: '早睡准备明天首次 10K。' },
      { dow: 0, type: 'run', title: 'W6-D5 首破10km 长跑（末2k M配速）', distanceKm: 10.0, hrZone: 'Z2 + 末2k M', paceRef: '前7.5k Z2 + 末2k 5:15~5:25/km', steps: ['热身 500m + 7.0km 稳态 Z2', '最后 2.0km 切入 M 配速 5:15~5:25/km + 冷身 500m'], note: '首次破 10K 兼带末段加速，跑完做足 10 分钟拉伸！' },
    ],
  },
  {
    week: 7,
    phase: '阶段二 · 控ACWR稳台 + 平地速度唤醒 + 双骑',
    isDeload: false,
    plannedKm: 33.5,
    days: [
      { dow: 1, type: 'rest', title: '🛌 强制休跑（压降 ACWR 消化 W6 大跑量）', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['W6 跑量飙升后 ACWR 破 2.0，周一严禁加跑！', '全身拉伸 + 泡沫轴放松小腿，睡满 8 小时'], note: '本周跑步稳在 33.5km 平台并叠加 2 节鱼雷 6 零冲击骑行，安全拉高 CTL！' },
      { dow: 2, type: 'run', title: 'W7-D1 平地节奏唤醒 6.5km（3km @ 172~182）', distanceKm: 6.5, hrZone: 'Z2 + 3km 172~182 bpm', paceRef: '平地中段 3km @ 5:35~5:55/km', steps: ['务必切回平地操场或平路跑！', '热身 2.0km Z2（步频 ≥170）+ 中段 3.0km 稳控 172~182 bpm + 冷身 1.5km'], note: '唤醒 1km 4:0x / 2km 9:09 的平地高速引擎，尽量白天暖和时跑！' },
      { dow: 3, type: 'run', title: '🔥 W7-D2 排酸跑 4.5km + 鱼雷6骑① 45m + 新版力量', distanceKm: 4.5, hrZone: '跑≤158 + 🚴 142~156', paceRef: '错开半天双练', steps: ['极轻排酸跑 4.5km（≤158 bpm，步频 ≥170）', '打破 60 天 0 骑行！白天骑鱼雷 6 平路 Z2 45m（小盘 85~95 rpm，下车拉 3m 髋）', '完成新版 5 动作防伤力量 3 组：扶墙提踵 / 靠墙勾脚尖 / 正常双腿臀桥 / 分腿蹲 / 平板支撑'], note: '零冲击拉高 CTL 压低 ACWR 的最强外挂！' },
      { dow: 4, type: 'run', title: '🔥 W7-D3 平地阈值巡航 7.5km（3×7m @ 178~188）', distanceKm: 7.5, hrZone: 'T 178~188 bpm', paceRef: '平地 5:15~5:40/km（步频174+）', steps: ['必在平地操场/平路跑，穿强风 2 Pro！', '热身 1.8km + 3 组×(7m 稳控 178~188 bpm + 2m 慢走/极慢颠让心率回落 25+ bpm) + 冷身 1.0km'], note: '收住前段别爆上 198，把真正抗乳酸巡航能力逼出来！' },
      { dow: 5, type: 'strength', title: '🔥 鱼雷6公路车 Z2 50m ② + 新版防伤力量（元旦必交）', distanceKm: 0, hrZone: '新版力量 + 🚴 142~156', paceRef: '65 分钟', steps: ['先做新版 5 动作防伤力量 3 组', '元旦白天晴暖必骑鱼雷 6 平路 Z2 50m（小盘 85~95 rpm，下车拉髋 3 分钟，护膝防风）'], note: '全周 2 节鱼雷 6 零冲击有氧拉满！' },
      { dow: 6, type: 'run', title: 'W7-D4 极轻恢复跑 4.0km（≤156，步频≥170）', distanceKm: 4.0, hrZone: 'Z1~Z2 · ≤156 bpm', paceRef: '7:40~8:20 /km', steps: ['极轻松跑 4.0km（步频 ≥170 spm）'], note: '尽量下午暖和时跑，早睡补碳水备战 11K。' },
      { dow: 0, type: 'run', title: '🔥 W7-D5 渐进长距离 11.0km（末3k强提168~178）', distanceKm: 11.0, hrZone: 'Z2 + 末3k 168~178', paceRef: '前7.5k Z2 + 末3k 强提', steps: ['尽量下午 13:30~16:30 白天跑！穿马力 2 Pro 或一体成型 5 代', '热身 500m + 主段 7.0km 稳 Z2（步频 ≥170）+ 末段 3.0km 强提 168~178 bpm + 冷身 500m'], note: '全周 33.5km + 2 节鱼雷 6 完美压回 ACWR，下周减量迎 10K 终极定标！' },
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
      { dow: 0, type: 'run', title: '🏆 W8-D4 平地 10K 全力摸底测试（终极定标）', distanceKm: 12.0, hrZone: '全力均匀推进', paceRef: '热身1.5k + 10K全力测速 + 0.5k放松', steps: ['务必平地操场/河边平路、白天跑！穿比赛碳板（飞影 PB 5.0 或 C202 6 Pro）', '热身 1.5km + 2×15s 加速 → 10.0km 前 3k 稳 5:15~5:30（轻松可稳 5:05~5:15），中段咬住步频 176+，末 2k 放开冲线 → 冷身 500m'], note: '终极裁判日：跑进 50 分锁冲 1:48~1:52，52~54 分锁死首半马稳破 2（1:54~1:59）！' },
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
      { dow: 3, type: 'run', title: 'W9-D2 恢复跑 5.5km + 进阶力量', distanceKm: 5.5, hrZone: 'Z1~Z2 + 单腿力量', paceRef: '6:15~6:50 /km', steps: ['极轻松慢跑 5.5km（≤156 bpm）', '进阶下肢防伤力量 3 组'], note: '双质量课之间必须彻底降速恢复。' },
      { dow: 4, type: 'run', title: 'W9-D3 连续阈值跑 9.0km（22分钟 T）', distanceKm: 9.0, hrZone: 'T 179~191 bpm', paceRef: '连续 22m @ 4:50~5:00/km', steps: ['热身 2.0km', '连续 22 分钟阈值巡航（4:50~5:00/km）', '放松 1.5km'], note: '耐乳酸硬仗，保持高步频不塌腰。' },
      { dow: 5, type: 'strength', title: '进阶防伤力量 + 鱼雷6公路车 Z2 50m', distanceKm: 0, hrZone: '单腿力量 + 🚴 142~156', paceRef: '65 分钟', steps: ['进阶力量 3 组 + 鱼雷 6 平路 Z2 50m（85~95 rpm，下车拉髋 3 分钟）'], note: '高强周护甲绝不能丢！' },
      { dow: 6, type: 'run', title: 'W9-D4 轻松恢复跑 5.5km', distanceKm: 5.5, hrZone: 'Z2 偏低心率', paceRef: '6:10~6:45 /km', steps: ['轻松跑 5.5km'], note: '为明天 14km 蓄力。' },
      { dow: 0, type: 'run', title: 'W9-D5 渐进长距离 14.0km（末4k HMP）', distanceKm: 14.0, hrZone: 'Z2 + 末4k HMP', paceRef: '前9.5k Z2 + 末4k 5:05~5:15/km', steps: ['热身 1.0km + 8.5km 稳态 Z2', '最后 4.0km 提速至半马配速 5:05~5:15/km + 冷身 500m'], note: '体验疲劳腿维持 5:10/km 的肌肉记忆。' },
    ],
  },
  {
    week: 10,
    phase: '阶段三 · 半马高强专项',
    isDeload: false,
    plannedKm: 46.5,
    days: [
      { dow: 1, type: 'rest', title: '休跑 + 可选鱼雷6轻松骑 45m', distanceKm: 0, hrZone: '休息 / 🚴 142~156', paceRef: '早睡 ≥8h', steps: ['拉伸放松 + 补足碳水蛋白'], note: '本周长距离拉到 16km 并开始首试能量胶！' },
      { dow: 2, type: 'run', title: 'W10-D1 VO2max 间歇 8.5km（5×800m）', distanceKm: 8.5, hrZone: 'I 192~205 bpm', paceRef: '间歇 4:15~4:25/km', steps: ['热身 2.0km', '5 组：800m @ 4:15~4:25/km + 2分钟慢跑恢复', '放松 1.5km'], note: '经典拉升最大摄氧量王牌课表！' },
      { dow: 3, type: 'run', title: 'W10-D2 恢复跑 6.0km + 进阶力量', distanceKm: 6.0, hrZone: 'Z1~Z2 + 单腿力量', paceRef: '6:15~6:50 /km', steps: ['极轻松恢复跑 6.0km + 进阶下肢力量 3 组'], note: '压低心率排酸。' },
      { dow: 4, type: 'run', title: 'W10-D3 半马配速巡航 10.0km（3×2km HMP）', distanceKm: 10.0, hrZone: 'HMP 174~185 bpm', paceRef: '3×2km @ 5:00~5:12/km', steps: ['热身 2.0km', '3 组：2.0km @ 5:00~5:12/km + 2分钟慢跑恢复', '放松 1.5km'], note: '建立 5:08/km 的自动巡航节奏。' },
      { dow: 5, type: 'strength', title: '进阶防伤力量 + 鱼雷6公路车 Z2 55m', distanceKm: 0, hrZone: '单腿力量 + 🚴 142~156', paceRef: '70 分钟', steps: ['进阶力量 3 组 + 鱼雷 6 平路 Z2 55 分钟（85~95 rpm，下车拉髋 3 分钟）'], note: '总有氧负荷等效 65km/周！' },
      { dow: 6, type: 'run', title: 'W10-D4 轻松恢复跑 6.0km', distanceKm: 6.0, hrZone: 'Z2 偏低心率', paceRef: '6:10~6:45 /km', steps: ['轻松跑 6.0km'], note: '早睡备战 16km。' },
      { dow: 0, type: 'run', title: 'W10-D5 长距离 16.0km（末4k HMP + 试胶）', distanceKm: 16.0, hrZone: 'Z2 + 末4k HMP', paceRef: '前11.5k Z2 + 末4k 5:05~5:15/km', steps: ['前 11.5km Z2（7km 实测吃 1 支能量胶配水）', '最后 4.0km 提至 5:05~5:15/km + 冷身 500m'], note: '核对肠胃耐受与补水节奏。' },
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
      { dow: 3, type: 'run', title: 'W11-D2 恢复跑 6.0km + 进阶力量', distanceKm: 6.0, hrZone: 'Z1~Z2 + 单腿力量', paceRef: '6:15~6:50 /km', steps: ['极轻松恢复跑 6.0km + 进阶下肢力量 3 组'], note: '绝不与间歇抢恢复。' },
      { dow: 4, type: 'run', title: 'W11-D3 半马配速专项 11.0km（2×3.5km）', distanceKm: 11.0, hrZone: 'HMP 174~185 bpm', paceRef: '2×3.5km @ 5:00~5:12/km', steps: ['热身 2.0km', '2 组：3.5km @ 5:00~5:12/km + 3分钟慢跑恢复', '放松 1.5km'], note: '模拟半马中段连续巡航强度。' },
      { dow: 5, type: 'strength', title: '进阶防伤力量 + 鱼雷6公路车 Z2 55m', distanceKm: 0, hrZone: '力量 + 🚴 142~156', paceRef: '70 分钟', steps: ['进阶力量 3 组 + 鱼雷 6 平路 Z2 55m（85~95 rpm，下车拉髋 3 分钟）'], note: '稳住膝踝关节。' },
      { dow: 6, type: 'run', title: 'W11-D4 轻松恢复跑 6.0km', distanceKm: 6.0, hrZone: 'Z2 偏低心率', paceRef: '6:10~6:45 /km', steps: ['轻松跑 6.0km'], note: '留足体力明天 18km。' },
      { dow: 0, type: 'run', title: 'W11-D5 长距离 18.0km（末5k HMP + 补给）', distanceKm: 18.0, hrZone: 'Z2 + 末5k HMP', paceRef: '前12.5k Z2 + 末5k 5:05~5:15/km', steps: ['前 12.5km Z2（7km、13km 演练补胶+盐丸+水）', '最后 5.0km 提至 5:05~5:15/km + 冷身 500m'], note: '首破 50km 周量达成！下周春节周减量消化。' },
    ],
  },
  {
    week: 12,
    phase: '阶段三 · 春节减量周',
    isDeload: true,
    plannedKm: 34.0,
    days: [
      { dow: 1, type: 'rest', title: '春节减量周 · 深度休跑', distanceKm: 0, hrZone: '深度恢复', paceRef: '早睡 ≥8h', steps: ['泡沫轴全身放松'], note: '主动减量 32% 消化 50km 负荷，同时兼顾 2/6 大年初一过年！' },
      { dow: 2, type: 'run', title: 'W12-D1 轻松跑 + 5×18s 加速', distanceKm: 7.0, hrZone: 'Z2 + 5×18s 加速', paceRef: '5:55~6:35 /km', steps: ['轻松跑 7.0km', '5×(18s 加速 + 60s 走休)'], note: '保持脚感轻快。' },
      { dow: 3, type: 'strength', title: '减量防伤力量 + 鱼雷6公路车 Z2 40m', distanceKm: 0, hrZone: '减量 2 组 + 🚴 142~156', paceRef: '50 分钟', steps: ['减量 2 组力量 + 鱼雷 6 平路 Z2 40m（85~95 rpm，下车拉髋 3 分钟）'], note: '保状态不堆疲劳。' },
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
      { dow: 1, type: 'rest', title: '巅峰周 · 周一休跑蓄力', distanceKm: 0, hrZone: '完全休息', paceRef: '早睡 ≥8h', steps: ['拉伸放松，检查小腿骨膜与跟腱状态'], note: '半马周期最高峰（54km + 20km 实战彩排），挺过这周半马破 1:50 十拿九稳！' },
      { dow: 2, type: 'run', title: 'W13-D1 VO2max 巅峰 9.0km（5×1000m）', distanceKm: 9.0, hrZone: 'I 192~205 bpm', paceRef: '5×1000m @ 4:20~4:30/km', steps: ['热身 2.0km', '5 组：1000m @ 4:20~4:30/km + 2分30秒慢跑恢复', '放松 1.5km'], note: '赛前最后一次最高摄氧量拔高！' },
      { dow: 3, type: 'run', title: 'W13-D2 恢复跑 6.5km + 进阶力量', distanceKm: 6.5, hrZone: 'Z1~Z2 + 单腿力量', paceRef: '6:15~6:50 /km', steps: ['极轻松恢复跑 6.5km + 进阶下肢力量 3 组'], note: '彻底排酸。' },
      { dow: 4, type: 'run', title: 'W13-D3 半马配速终极模拟 12.0km（连8k HMP）', distanceKm: 12.0, hrZone: 'HMP 174~185 bpm', paceRef: '连续 8km @ 5:00~5:12/km', steps: ['热身 2.0km', '连续 8.0km 稳态半马配速 5:00~5:12/km', '放松 2.0km'], note: '核心验证课：稳住心率不飙升即宣告具备破 1:50 实力！' },
      { dow: 5, type: 'strength', title: '轻量防伤力量 + 鱼雷6公路车 Z2 45m', distanceKm: 0, hrZone: '力量2组 + 🚴 142~156', paceRef: '60 分钟', steps: ['减量 2 组防伤力量 + 鱼雷 6 平路 Z2 45m（85~95 rpm，下车拉髋 3 分钟）'], note: '早睡准备周日 20km 终极彩排。' },
      { dow: 6, type: 'run', title: 'W13-D4 轻松恢复跑 6.5km', distanceKm: 6.5, hrZone: 'Z2 偏低心率', paceRef: '6:10~6:45 /km', steps: ['轻松跑 6.5km'], note: '提前备好明天比赛服、战靴、能量胶与盐丸。' },
      { dow: 0, type: 'run', title: 'W13-D5 终极实战彩排 20.0km（末6k HMP）', distanceKm: 20.0, hrZone: 'Z2 + 末6k HMP', paceRef: '前13.5k Z2 + 末6k 5:05~5:15/km', steps: ['全套参赛装备上场，7km / 14km 实测补胶+水', '前 13.5km 稳在 Z2', '最后 6.0km 切入 5:05~5:15/km 强力收官 + 冷身 500m'], note: '完成 20km 终极演练，正式进入 2 周减量收口！' },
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
      { dow: 3, type: 'strength', title: '极轻量核心激活', distanceKm: 0, hrZone: '减量 2 组', paceRef: '12 分钟', steps: ['臀桥 + 平板支撑 + 拉伸（禁止力竭腿）'], note: '保护腿部弹性。' },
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
};
