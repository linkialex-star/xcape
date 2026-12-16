# Arquitetura XCAPE — GitHub + Azure

Consulte o [README.md](../README.md) para o estado operacional e as etapas de ativação.

## Componentes

1. **GitHub:** repositório oficial, histórico, CI/CD e documentação.
2. **GitHub Pages:** hospedagem do frontend estático.
3. **GitHub Actions:** build, validação e publicação do site; workflow manual de provisionamento Azure.
4. **Azure Linux VM:** host persistente do motor de rádio.
5. **AzuraCast + Liquidsoap + Icecast:** biblioteca, playlists, AutoDJ e entrega do stream.
6. **GitHub OIDC:** autenticação federada dos workflows no Azure, sem senha ou client secret armazenado.

## Separação de responsabilidades

- GitHub Pages entrega HTML/CSS/JS; não mantém daemon de áudio.
- GitHub Actions executa tarefas temporárias; não transmite áudio 24/7.
- Azure VM mantém Docker/AzuraCast/Liquidsoap/Icecast ativos.
- O navegador recebe um único stream público HTTPS e metadados publicados pela estação.

## Segurança

- Não versionar senhas, tokens, client secrets ou chaves privadas.
- Usar OIDC e permissões mínimas para automação.
- Restringir SSH por IP e não expor portas administrativas desnecessárias.
- Não publicar credenciais em variáveis Vite ou no frontend.
- Confirmar custos e orçamento antes de criar recursos pagos.

## Estado

O frontend e os workflows estão versionados. Azure, VM, estação, AutoDJ e stream só serão marcados como ativos após provisionamento e testes externos documentados.
