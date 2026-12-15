# Publicação e infraestrutura

## Frontend
Pode ser publicado em Vercel, Netlify ou hospedagem estática:
- Build command: `npm run build`
- Output directory: `dist`
- Node: 20+

Configure `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_RADIO_STREAM_URL` e opcionalmente `VITE_AZURACAST_NOWPLAYING_URL`.

## Serviços necessários
1. Projeto Supabase com a migration em `supabase/migrations` aplicada.
2. Instância AzuraCast provisionada e estação criada.
3. HTTPS e URL de stream pública Icecast/AzuraCast.
4. Backend/Edge Functions para chamadas administrativas autenticadas.

O frontend sozinho não instala nem mantém uma transmissão 24/7. Não coloque tokens administrativos em variáveis `VITE_*`.
