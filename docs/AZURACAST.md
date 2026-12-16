# AzuraCast integration

XCAPE separates the public listener experience from station administration.

## Public now-playing endpoint

Set `VITE_AZURACAST_NOWPLAYING_URL` to the public AzuraCast now-playing endpoint for the station, for example:

```text
https://radio.example.com/api/nowplaying/1
```

The endpoint must be publicly readable and return the AzuraCast `station.is_online`, `now_playing.song`, `now_playing.is_live`, and `listeners.current` fields. The frontend polls this endpoint and never receives an AzuraCast administration key. Without `station.is_online`, the UI shows an unknown status instead of claiming the stream is on air.

## Stream

Set `VITE_RADIO_STREAM_URL` to the public listener mount URL (for example, the station's public MP3/AAC mount). This is the audio URL consumed by the browser player.

## Administrative operations

Uploads, media deletion, playlist synchronization, AutoDJ configuration, station settings, and live-source management must run on a trusted server or Supabase Edge Function. Store the AzuraCast base URL, station identifier, and API key as server-side secrets only. Set `XCAPE_ALLOWED_ORIGIN` to the exact public site origin when using a custom domain; the function defaults to the XCAPE GitHub Pages origin. Never put an AzuraCast API key, Supabase service-role key, or LiveKit secret in a `VITE_*` variable or committed file.

Playlist/media synchronization reports API or database failures instead of treating skipped or rejected files as linked. When attaching tracks, it preserves their existing AzuraCast playlist memberships. A playlist with no selected tracks can be created, but it will not play audio until synchronized media is associated with it.

The SQL tables in migration `0002_station_operations.sql` are metadata and application-side organization; they do not replace AzuraCast's media database or make AutoDJ run. A server-side adapter must synchronize those records with the AzuraCast API and report failures instead of claiming success.

## Still required to activate

- AzuraCast instance URL and station ID, plus a public stream URL and Now Playing endpoint.
- Supabase project with the migrations applied, the `xcape-radio` Edge Function deployed, and its AzuraCast secrets configured server-side.
- A configured station AutoDJ schedule and a verified live input source.
