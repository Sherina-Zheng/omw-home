import { normalizeRouteId } from './lines';

// MTA's public GTFS-realtime subway alerts feed, JSON version. No API key needed.
export const MTA_ALERTS_URL =
  'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/camsys%2Fsubway-alerts.json';

function pickText(field) {
  const list = field && field.translation;
  if (!Array.isArray(list) || list.length === 0) return '';
  const plain = list.find((t) => t.language === 'en') || list.find((t) => !String(t.language || '').includes('html'));
  return ((plain || list[0]).text || '').trim();
}

function isActiveNow(periods, nowSec) {
  if (!Array.isArray(periods) || periods.length === 0) return true;
  return periods.some((p) => {
    const start = Number(p.start || 0);
    const end = Number(p.end || 0);
    return start <= nowSec && (end === 0 || end >= nowSec);
  });
}

export function parseAlerts(json, nowSec = Math.floor(Date.now() / 1000)) {
  const entities = (json && json.entity) || [];
  const out = [];
  for (const e of entities) {
    const a = e.alert;
    if (!a) continue;
    if (!isActiveNow(a.active_period, nowSec)) continue;
    const lines = [
      ...new Set(
        (a.informed_entity || [])
          .map((ie) => normalizeRouteId(ie.route_id))
          .filter(Boolean),
      ),
    ];
    if (lines.length === 0) continue;
    const mercury = a['transit_realtime.mercury_alert'] || {};
    out.push({
      id: e.id,
      lines,
      kind: mercury.alert_type || '',
      header: pickText(a.header_text),
      description: pickText(a.description_text),
      updatedAt: Number(mercury.updated_at || mercury.created_at || 0),
    });
  }
  out.sort((x, y) => y.updatedAt - x.updatedAt);
  return out;
}

export async function fetchAlerts() {
  const res = await fetch(MTA_ALERTS_URL, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error('MTA ' + res.status);
  return parseAlerts(await res.json());
}

// Chinese labels for MTA alert types. Unknown types fall back to the English label.
const KIND_ZH = {
  Delays: '延误',
  'Severe Delays': '严重延误',
  'Some Delays': '部分延误',
  'Part Suspended': '部分停运',
  Suspended: '停运',
  'Planned - Part Suspended': '计划停运',
  'Planned - Suspended': '计划停运',
  'Planned - Stops Skipped': '跳站',
  'Planned - Express to Local': '快车改慢车',
  'Planned - Local to Express': '慢车改快车',
  'Planned - Reroute': '改道',
  'Planned - Trains Rerouted': '改道',
  'Stops Skipped': '跳站',
  'Trains Rerouted': '改道',
  'Reduced Service': '班次减少',
  'Planned Work': '施工',
  'Station Notice': '车站通知',
  'Special Schedule': '特别时刻表',
  'Extra Service': '加开列车',
  'Boarding Change': '上车位置变更',
};

const KIND_HANT_FIX = { 延误: '延誤', 严重延误: '嚴重延誤', 部分延误: '部分延誤', 部分停运: '部分停運', 停运: '停運', 计划停运: '計劃停運', 快车改慢车: '快車改慢車', 慢车改快车: '慢車改快車', 改道: '改道', 班次减少: '班次減少', 施工: '施工', 车站通知: '車站通知', 特别时刻表: '特別時刻表', 加开列车: '加開列車', 上车位置变更: '上車位置變更', 跳站: '跳站', 通知: '通知' };

const KIND_ES = {
  Delays: 'Retrasos',
  'Severe Delays': 'Retrasos graves',
  'Some Delays': 'Algunos retrasos',
  'Part Suspended': 'Suspensión parcial',
  Suspended: 'Suspendido',
  'Planned - Part Suspended': 'Suspensión programada',
  'Planned - Suspended': 'Suspensión programada',
  'Planned - Stops Skipped': 'Paradas omitidas',
  'Planned - Express to Local': 'Expreso a local',
  'Planned - Local to Express': 'Local a expreso',
  'Planned - Reroute': 'Desvío',
  'Planned - Trains Rerouted': 'Desvío',
  'Stops Skipped': 'Paradas omitidas',
  'Trains Rerouted': 'Desvío',
  'Reduced Service': 'Servicio reducido',
  'Planned Work': 'Obras',
  'Station Notice': 'Aviso de estación',
  'Special Schedule': 'Horario especial',
  'Extra Service': 'Servicio adicional',
  'Boarding Change': 'Cambio de abordaje',
};

// lang is 'zh' | 'en' | 'es'; script is 'hans' | 'hant'.
export function kindLabel(kind, lang, script) {
  if (lang === 'zh') {
    const zh = kind ? KIND_ZH[kind] || kind : '通知';
    return script === 'hant' ? KIND_HANT_FIX[zh] || zh : zh;
  }
  if (!kind) return lang === 'es' ? 'Aviso' : 'Alert';
  if (lang === 'es') return KIND_ES[kind] || kind;
  return kind;
}

// Delay-type alerts get the yellow pill; everything else is informational.
export function isDisruption(kind) {
  return /delay|suspend|reroute|skipped|reduced/i.test(kind || '');
}

export function timeAgo(sec, lang, script) {
  if (lang === 'zh' && script === 'hant') return timeAgo(sec, 'zh').replace('分钟', '分鐘').replace('小时', '小時').replace('刚刚', '剛剛');
  if (!sec) return '';
  const min = Math.max(0, Math.round((Date.now() / 1000 - sec) / 60));
  if (lang === 'zh') {
    if (min < 1) return '刚刚';
    if (min < 60) return min + ' 分钟前';
    const h = Math.round(min / 60);
    return h < 24 ? h + ' 小时前' : Math.round(h / 24) + ' 天前';
  }
  if (lang === 'es') {
    if (min < 1) return 'ahora';
    if (min < 60) return 'hace ' + min + ' min';
    const h = Math.round(min / 60);
    return h < 24 ? 'hace ' + h + ' h' : 'hace ' + Math.round(h / 24) + ' d';
  }
  if (min < 1) return 'just now';
  if (min < 60) return min + ' min ago';
  const h = Math.round(min / 60);
  return h < 24 ? h + ' h ago' : Math.round(h / 24) + ' d ago';
}
