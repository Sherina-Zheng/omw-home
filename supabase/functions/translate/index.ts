// Supabase Edge Function: translate MTA subway alerts for OMW Home / 归家的路.
//
// The app sends only { target, ids }. This function reads the alert text from
// the MTA's public feed itself, so it can only ever translate real MTA alerts,
// and no rider data is involved. Translations are stored in the
// alert_translations table, so each alert version is translated once per language.
//
// Secrets (Supabase dashboard > Edge Functions > Secrets): ANTHROPIC_API_KEY.
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.

import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";

const MODEL = "claude-opus-5-5";
const MTA_ALERTS_URL =
  "https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/camsys%2Fsubway-alerts.json";
const TARGETS: Record<string, string> = {
  "zh-Hans": "Simplified Chinese (简体中文)",
  "zh-Hant": "Traditional Chinese (繁體中文)",
  es: "Spanish (español)",
};
const MAX_IDS = 20;

const anthropic = new Anthropic(); // reads ANTHROPIC_API_KEY
const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
};

type Alert = { id: string; updatedAt: number; kind: string; header: string; description: string };

function pickText(field: any): string {
  const list = field?.translation;
  if (!Array.isArray(list) || list.length === 0) return "";
  const plain = list.find((t: any) => t.language === "en") ||
    list.find((t: any) => !String(t.language || "").includes("html"));
  return String((plain || list[0]).text || "").trim();
}

let feedCache: { at: number; alerts: Map<string, Alert> } | null = null;

async function mtaAlerts(): Promise<Map<string, Alert>> {
  if (feedCache && Date.now() - feedCache.at < 60_000) return feedCache.alerts;
  const res = await fetch(MTA_ALERTS_URL, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error("MTA feed " + res.status);
  const json = await res.json();
  const alerts = new Map<string, Alert>();
  for (const e of json.entity || []) {
    const a = e.alert;
    if (!a) continue;
    const m = a["transit_realtime.mercury_alert"] || {};
    alerts.set(String(e.id), {
      id: String(e.id),
      updatedAt: Number(m.updated_at || m.created_at || 0),
      kind: m.alert_type || "",
      header: pickText(a.header_text),
      description: pickText(a.description_text),
    });
  }
  feedCache = { at: Date.now(), alerts };
  return alerts;
}

const SCHEMA = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          text: { type: "string" },
          details: { type: "string" },
          meaning: { type: "string" },
        },
        required: ["id", "title", "text", "details", "meaning"],
        additionalProperties: false,
      },
    },
  },
  required: ["items"],
  additionalProperties: false,
};

function systemPrompt(language: string): string {
  return `You translate official New York City subway service alerts from the MTA for riders who read ${language}. Many of them are heading home late at night, often on a phone, sometimes tired or anxious, so the translation has to be accurate and easy to read at a glance.

For each alert, return:
- title: a short headline of the alert in ${language} (about 18 Chinese characters or 8 words at most).
- text: a faithful, complete translation of the alert's main text.
- details: a faithful translation of the additional details, or an empty string if there are none.
- meaning: one or two short sentences telling the rider what this means for their trip, for example "expect a slower ride" or "take the shuttle bus between these stations". Use only what the alert says. If the alert gives nothing practical beyond the text, return an empty string.

Keep station names, street names, and line names exactly as the MTA writes them in English, because riders have to match them to signs in the station. Keep line tokens in square brackets such as [7] or [F] unchanged. Keep times, dates and numbers accurate. Never add facts, advice or reassurance that the alert does not support. Return every alert you are given, using its id.`;
}

async function translate(alerts: Alert[], target: string) {
  const input = alerts.map((a) => ({ id: a.id, type: a.kind, text: a.header, details: a.description }));
  const response = await anthropic.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
    system: systemPrompt(TARGETS[target]),
    messages: [{ role: "user", content: JSON.stringify(input) }],
  } as any);
  if (response.stop_reason === "refusal") throw new Error("translation declined");
  if (response.stop_reason === "max_tokens") throw new Error("translation too long");
  const block = response.content.find((b: any) => b.type === "text") as any;
  const parsed = JSON.parse(block?.text || "{}");
  return Array.isArray(parsed.items) ? parsed.items : [];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

  try {
    const { target, ids } = await req.json();
    if (!TARGETS[target]) return reply({ error: "unknown target" }, 400);
    if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_IDS) return reply({ error: "bad ids" }, 400);
    const wanted = [...new Set(ids.map(String))].filter((id) => id.length <= 120);

    const feed = await mtaAlerts();
    const alerts = wanted.map((id) => feed.get(id)).filter(Boolean) as Alert[];
    if (alerts.length === 0) return reply({ translations: {} });

    const { data: rows, error } = await db
      .from("alert_translations")
      .select("alert_id, updated_at, title, text, details, meaning")
      .eq("target", target)
      .in("alert_id", alerts.map((a) => a.id));
    if (error) throw error;

    const out: Record<string, unknown> = {};
    const missing: Alert[] = [];
    for (const a of alerts) {
      const row = rows?.find((r) => r.alert_id === a.id && Number(r.updated_at) === a.updatedAt);
      if (row) out[a.id] = { updatedAt: a.updatedAt, title: row.title, text: row.text, details: row.details, meaning: row.meaning };
      else missing.push(a);
    }

    if (missing.length > 0) {
      const items = await translate(missing, target);
      const fresh = [];
      for (const a of missing) {
        const it = items.find((x: any) => x.id === a.id);
        if (!it || !it.text) continue;
        out[a.id] = { updatedAt: a.updatedAt, title: it.title, text: it.text, details: it.details, meaning: it.meaning };
        fresh.push({ alert_id: a.id, updated_at: a.updatedAt, target, title: it.title, text: it.text, details: it.details, meaning: it.meaning });
      }
      if (fresh.length > 0) await db.from("alert_translations").upsert(fresh);
    }
    return reply({ translations: out });
  } catch (e) {
    console.error(e);
    return reply({ error: "translation failed" }, 500);
  }
});
