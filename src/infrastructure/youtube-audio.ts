import { spawn } from 'node:child_process';

export function openYouTubeAudio(url: URL) {
  const downloader = spawn('yt-dlp', [
    '--ignore-config', '--no-playlist', '--no-progress',
    '--js-runtimes', 'node', '--socket-timeout', '10',
    '--format', 'bestaudio', '--output', '-', '--', url.href,
  ], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });

  downloader.stderr.setEncoding('utf8');
  downloader.stderr.on('data', (message: string) => console.error(message.trimEnd()));
  downloader.on('error', (error) => {
    console.error('Falha ao executar yt-dlp:', error);
    downloader.stdout.destroy();
  });

  return {
    stream: downloader.stdout,
    close: () => {
      downloader.stdout.destroy();
      downloader.kill();
    },
  };
}
