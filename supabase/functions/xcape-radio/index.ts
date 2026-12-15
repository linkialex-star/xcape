// XCAPE -> AzuraCast server-side bridge. Never expose the AzuraCast API key in Vite.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("XCAPE_ALLOWED_ORIGIN") ?? "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const azuracastBase = Deno.env.get("AZURACAST_BASE_URL")?.replace(/\/$/, "");
  const azuracastKey = Deno.env.get("AZURACAST_API_KEY");
  const stationId = Deno.env.get("AZURACAST_STATION_ID");
  if (!supabaseUrl || !anonKey || !serviceKey || !azuracastBase || !azuracastKey || !stationId) {
    return json({ error: "Integração incompleta: configure os secrets do Supabase e AzuraCast." }, 503);
  }

  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Authentication required" }, 401);
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return json({ error: "Invalid session" }, 401);

  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const { data: profile } = await admin.from("profiles").select("role").eq("id", userData.user.id).maybeSingle();
  if (!profile || !["owner", "admin", "operator", "producer"].includes(profile.role)) {
    return json({ error: "Insufficient permissions" }, 403);
  }

  const api = async (path: string, init: RequestInit = {}) => fetch(`${azuracastBase}/station/${stationId}/${path}`, {
    ...init,
    headers: { "X-API-Key": azuracastKey, ...(init.headers ?? {}) },
  });

  try {
    const body = await req.json();
    if (body.action === "status") {
      const response = await api("status");
      const data = await response.json();
      return json(data, response.status);
    }
    if (body.action === "playlists") {
      const response = await api("playlists");
      const data = await response.json();
      return json(data, response.status);
    }
    if (body.action === "sync_media" && typeof body.track_id === "string") {
      const { data: track, error: trackError } = await admin
        .from("music_library").select("*").eq("id", body.track_id).single();
      if (trackError || !track?.storage_path) return json({ error: "Faixa ou arquivo não encontrado no armazenamento XCAPE." }, 404);
      const { data: file, error: fileError } = await admin.storage.from("xcape-audio").download(track.storage_path);
      if (fileError || !file) return json({ error: "Não foi possível baixar o arquivo do Storage." }, 502);

      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = "";
      const chunkSize = 0x8000;
      for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
      }
      const fileName = track.storage_path.split("/").pop() || "xcape-audio.mp3";
      const response = await api("files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: fileName, file: btoa(binary) }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) return json({ error: "AzuraCast recusou o arquivo.", details: result }, response.status);
      const mediaId = result.id ?? result.media_id ?? result.unique_id ?? null;
      await admin.from("music_library").update({
        status: "synced",
        azuracast_media_id: mediaId ? String(mediaId) : JSON.stringify(result),
        updated_at: new Date().toISOString(),
      }).eq("id", track.id);
      return json({ ok: true, message: "Arquivo enviado ao AzuraCast.", azuracast: result });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unexpected integration error" }, 500);
  }
});
