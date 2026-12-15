# Library boundaries

- `supabase.ts`: browser-safe Supabase client using the publishable/anon key and RLS.
- `nowplaying.ts`: browser-safe, public AzuraCast now-playing reader.
- `azuracast-admin.ts`: server-only API adapter contract. Never import into React/Vite browser bundles. Move or duplicate this implementation into an Edge Function/server package before enabling protected operations.
