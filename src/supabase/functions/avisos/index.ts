// Forja Gym · función «avisos»: manda las notificaciones push (fin del descanso, revisión mensual).
// La llama la base de datos cada 10 s (pg_cron) solo si hay algún aviso pendiente.
// Las claves VAPID las genera ella misma la primera vez y las guarda en forja_config (tabla privada).
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type,x-secreto,authorization,apikey" };

async function config(): Promise<Record<string, string>> {
  const { data } = await sb.from("forja_config").select("clave,valor");
  const m: Record<string, string> = Object.fromEntries((data || []).map((r) => [r.clave, r.valor]));
  if (!m.vapid_pub || !m.vapid_priv) {
    const k = webpush.generateVAPIDKeys();
    await sb.from("forja_config").upsert([{ clave: "vapid_pub", valor: k.publicKey }, { clave: "vapid_priv", valor: k.privateKey }]);
    m.vapid_pub = k.publicKey; m.vapid_priv = k.privateKey;
  }
  return m;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const m = await config();
  if (req.method === "GET") return Response.json({ vapid: m.vapid_pub }, { headers: CORS });
  if (!m.secreto || req.headers.get("x-secreto") !== m.secreto) return new Response("no", { status: 401, headers: CORS });

  webpush.setVapidDetails("https://dario4bsanroque-cell.github.io/forja/", m.vapid_pub, m.vapid_priv);
  const hasta = new Date(Date.now() + 3000).toISOString();
  const { data: avisos } = await sb.from("forja_avisos").select("*").eq("enviado", false).lte("enviar_en", hasta).limit(50);
  let enviados = 0;
  for (const a of avisos || []) {
    const { data: subs } = await sb.from("forja_push").select("endpoint,sub").eq("user_id", a.user_id);
    for (const s of subs || []) {
      try {
        await webpush.sendNotification(s.sub, JSON.stringify({ titulo: a.titulo, cuerpo: a.cuerpo, url: a.url || "./", tag: a.clave }), { TTL: 120, urgency: "high" });
        enviados++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await sb.from("forja_push").delete().eq("endpoint", s.endpoint);
      }
    }
    await sb.from("forja_avisos").update({ enviado: true }).eq("user_id", a.user_id).eq("clave", a.clave);
  }
  return Response.json({ enviados }, { headers: CORS });
});
