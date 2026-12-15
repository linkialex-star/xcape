# Arquitetura XCAPE

## Separação de responsabilidades
- **Web (React):** site público, player HTML5, programação e futura área administrativa.
- **Supabase:** identidade, perfis, metadados de programação e histórico complementar.
- **AzuraCast:** estação, AutoDJ, biblioteca musical, playlists, agendamento, API e estatísticas.
- **Liquidsoap:** lógica de emissão, fallback, transições e encadeamento de fontes.
- **Icecast:** distribuição HTTP do áudio aos ouvintes.
- **LiveKit/WebRTC (etapa posterior):** contribuição de áudio/vídeo ao vivo. A publicação é feita por cliente dedicado; o navegador do ouvinte não sustenta o AutoDJ.

## Fluxo de áudio
Biblioteca/playlist → AutoDJ (AzuraCast/Liquidsoap) → Icecast → player XCAPE.
Contribuição ao vivo → gateway de ingestão → Liquidsoap → Icecast.

## Segurança
- Variáveis `VITE_*` são públicas. Somente URL pública e anon key do Supabase podem estar no frontend.
- Chaves AzuraCast, service_role do Supabase e segredos LiveKit ficam em backend/secret manager.
- Operações administrativas devem usar Edge Functions/API server com autenticação e autorização por função.
- Nunca conceder role admin a partir de metadados editáveis pelo usuário.

## Próximos módulos
1. Login e controle de acesso por função.
2. Backend seguro para AzuraCast (estações, mídia, playlists, AutoDJ, agendamento).
3. Upload para Storage e sincronização real com a biblioteca AzuraCast.
4. Estado de agora tocando, capa, histórico e estatísticas via endpoint público.
5. Painel de live e ingestão audiovisual.
