# Discord Bot 

Bot de Discord em TypeScript com comandos slash, avatares e reprodução de áudio do YouTube em canais de voz.

| Comando | O que faz |
| --- | --- |
| `/ping` | Mostra a latência do gateway do Discord. |
| `/avatar usuario:@pessoa` | Exibe o avatar da pessoa selecionada. O campo opcional usa seu próprio avatar quando vazio. |
| `/tocar link:<URL do YouTube>` | Reproduz o áudio de um vídeo no seu canal de voz. |
| `/pausar` | Pausa a faixa atual. |
| `/continuar` | Retoma a faixa. |
| `/parar` | Encerra a reprodução e desconecta o bot. |

## Executar localmente

Você precisa de Node.js 24.17 ou superior, npm, FFmpeg e o [executável oficial do yt-dlp](https://github.com/yt-dlp/yt-dlp/releases/latest). No Windows, baixe `yt-dlp.exe` e coloque-o em uma pasta do PATH. Confira no PowerShell com `ffmpeg -version` e `yt-dlp --version`.

1. Crie um aplicativo no [Discord Developer Portal](https://discord.com/developers/applications).
2. Em **Installation**, configure **Guild Install** com os escopos `bot` e `applications.commands`. Dê ao bot as permissões `View Channel`, `Send Messages`, `Embed Links`, `Connect` e `Speak`. Use o link de instalação para adicionar o bot a um servidor de teste.
3. No PowerShell, rode os comandos abaixo na pasta do projeto.

```powershell
npm ci
Copy-Item .env.example .env
```

4. Preencha `.env` com o token da seção **Bot**, o **Application ID** da seção **General Information** e o ID do servidor. Para copiar o ID do servidor, ative o **Modo desenvolvedor** nas configurações avançadas do Discord e clique com o botão direito no ícone do servidor. Guarde o token no `.env`, que o Git ignora.
5. Compile, registre os comandos no servidor de teste e inicie o bot.

```powershell
npm run build
npm run commands:register
npm start
```

Entre em um canal de voz e use `/tocar` com o link de um vídeo público no campo `link`. O bot aceita os formatos `youtube.com/watch?v=...` e `youtu.be/...`, toca um vídeo por servidor e sai do canal ao terminar. O áudio é transmitido sem salvar um arquivo de música. Se o YouTube mudar e a reprodução falhar, atualize o yt-dlp oficial com `yt-dlp -U`.

Para consultar o avatar de outra pessoa, digite `/avatar` e selecione a pessoa no campo `usuario`. Clique no título da resposta para abrir a imagem.

## Arquitetura

| Camada | Responsabilidade |
| --- | --- |
| `src/presentation/` | Define os comandos slash, lê as opções e responde no Discord. |
| `src/application/` | Valida links do YouTube e define as operações e o contrato do player. |
| `src/infrastructure/` | Abre o fluxo de áudio com yt-dlp e gerencia a conexão de voz com o Discord. |
| `src/main.ts` | Cria as implementações e injeta as dependências no serviço de música. |
| `src/register.ts` | Envia as definições dos comandos para o servidor de teste. |

O fluxo de `/tocar` passa do comando para o serviço de música, que valida o link e chama o player. Como o serviço depende de uma interface TypeScript, dá para testar essa lógica com um player simulado. Comandos que só consultam dados do Discord, como `/avatar`, ficam na camada de apresentação.

O GitHub Actions instala as dependências do lockfile e compila o TypeScript em cada push e pull request. Para executar a mesma verificação localmente, use `npm ci` e `npm run build`.