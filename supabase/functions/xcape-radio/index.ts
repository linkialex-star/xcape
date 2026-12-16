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
  if (userData.user.email?.toLowerCase() !== "linkialex@gmail.com") {
    return json({ error: "Only the authorized XCAPE owner account may use this integration." }, 403);
  }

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
    if (body.action === "delete_playlist" && typeof body.playlist_id === "string") {
      const { data: playlist, error } = await admin.from("radio_playlists")
        .select("*").eq("id", body.playlist_id).single();
      if (error || !playlist) return json({ error: "Playlist XCAPE não encontrada." }, 404);
      if (playlist.azuracast_playlist_id) {
        const response = await api(`playlist/${playlist.azuracast_playlist_id}`, { method: "DELETE" });
        if (!response.ok) return json({ error: "Não foi possível excluir a playlist no AzuraCast." }, response.status);
      }
      const { error: deleteError } = await admin.from("radio_playlists").delete().eq("id", playlist.id);
      if (deleteError) return json({ error: deleteError.message }, 500);
      return json({ ok: true, message: "Playlist removida do painel e do AutoDJ." });
    }
    if (body.action === "sync_playlist" && typeof body.playlist_id === "string") {
      const { data: playlist, error: playlistError } = await admin
        .from("radio_playlists").select("*").eq("id", body.playlist_id).single();
      if (playlistError || !playlist) return json({ error: "Playlist XCAPE não encontrada." }, 404);

      let remotePlaylistId = playlist.azuracast_playlist_id;
      if (!remotePlaylistId) {
        const createResponse = await api("playlists", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: playlist.name,
            source: "songs",
            type: "default",
            order: playlist.is_random ? "shuffle" : "sequential",
            is_enabled: playlist.is_enabled,
            is_jingle: playlist.playlist_type === "jingle",
            play_per_songs: 0,
            play_per_minutes: 0,
            play_per_hour_minute: 0,
            weight: 3,
            include_in_automation: true,
            include_in_requests: false,
            include_in_on_demand: false,
            avoid_duplicates: playlist.avoid_replay_minutes > 0,
            schedule_items: [],
          }),
        });
        const created = await createResponse.json().catch(() => ({}));
        if (!createResponse.ok || !created.id) return json({ error: "AzuraCast não conseguiu criar a playlist.", details: created }, createResponse.status || 502);
        remotePlaylistId = created.id;
        await admin.from("radio_playlists").update({ azuracast_playlist_id: remotePlaylistId }).eq("id", playlist.id);
      } else {
        const updateResponse = await api(`playlist/${remotePlaylistId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            is_enabled: playlist.is_enabled,
            order: playlist.is_random ? "shuffle" : "sequential",
            avoid_duplicates: playlist.avoid_replay_minutes > 0,
          }),
        });
        if (!updateResponse.ok) {
          const details = await updateResponse.json().catch(() => ({}));
          return json({ error: "Não foi possível atualizar a playlist no AzuraCast.", details }, updateResponse.status);
        }
      }

      const { data: members, error: membersError } = await admin
        .from("playlist_tracks").select("track_id").eq("playlist_id", playlist.id);
      if (membersError) return json({ error: membersError.message }, 500);
      let attached = 0;
      for (const member of members ?? []) {
        const { data: track } = await admin.from("music_library")
          .select("azuracast_media_id").eq("id", member.track_id).single();
        if (!track?.azuracast_media_id) continue;
        const updateResponse = await api(`file/${track.azuracast_media_id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ playlists: [remotePlaylistId] }),
        });
        if (updateResponse.ok) attached++;
      }
      return json({ ok: true, playlist_id: remotePlaylistId, attached, total: members?.length ?? 0,
        message: `Playlist sincronizada; ${attached} faixa(s) vinculada(s) no AzuraCast.` });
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
      let mediaId = result.id ?? result.media_id ?? result.unique_id ?? null;
      if (!mediaId) {
        const filesResponse = await api("files");
        const filesData = await filesResponse.json().catch(() => []);
        const files = Array.isArray(filesData) ? filesData : (filesData?.files ?? filesData?.records ?? []);
        const match = files.find((item: any) => item.path === fileName || item.name === fileName || item.filename === fileName);
        mediaId = match?.id ?? match?.media_id ?? null;
      }
      await admin.from("music_library").update({
        status: mediaId ? "synced" : "uploaded",
        azuracast_media_id: mediaId ? String(mediaId) : null,
        updated_at: new Date().toISOString(),
      }).eq("id", track.id);
      return json({ ok: true, media_id: mediaId, message: mediaId ? "Arquivo enviado e identificado no AzuraCast." : "Arquivo enviado, mas não foi possível identificar o ID da mídia. Confira a biblioteca do AzuraCast antes de associar à playlist.", azuracast: result });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unexpected integration error" }, 500);
  }
});
