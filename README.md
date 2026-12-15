# XCAPE Radio

Plataforma web para rádio online 24/7. O frontend é separado do motor de transmissão: AzuraCast/Liquidsoap/Icecast executam o AutoDJ e a distribuição de áudio; o site consome o stream e as APIs configuradas.

## Stack
- React + TypeScript + Vite
- Tailwind CSS
- Supabase Auth, Postgres e Storage
- Integração prevista com AzuraCast (stream, API e gestão de mídia)

## Desenvolvimento
1. Instale Node.js 20+.
2. Copie `.env.example` para `.env.local` e preencha as variáveis.
3. Execute `npm install` e `npm run dev`.

Sem credenciais, o site abre em modo de demonstração visual. Isso não inicia nem simula um servidor de rádio real.

## Infraestrutura
Consulte [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) e [docs/DEPLOY.md](docs/DEPLOY.md). Nunca publique chaves privadas no frontend. A integração administrativa com AzuraCast deve passar por um backend seguro.

## Estado
Fundação inicial do produto. Os módulos de operação dependem da configuração de Supabase e de uma instância AzuraCast acessível.
