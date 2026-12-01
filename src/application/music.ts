export type VoiceRoom = { serverId: string; channelId: string };
export type PlaybackAction = 'pausar' | 'continuar' | 'parar';

export class MusicError extends Error {}

export interface VoicePlayer<Room extends VoiceRoom> {
  activeChannel(serverId: string): string | undefined;
  play(room: Room, videoUrl: URL): Promise<void>;
  control(serverId: string, action: PlaybackAction): boolean;
}

export function youtubeVideoUrl(input: string): URL {
  const url = URL.parse(input.trim());
  let id: string | null | undefined;
  if (url?.protocol === 'https:' && !url.port && !url.username && !url.password) {
    if (url.hostname === 'youtu.be') {
      id = /^\/([\w-]+)\/?$/.exec(url.pathname)?.[1];
    } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'].includes(url.hostname)) {
      id = url.pathname === '/watch' ? url.searchParams.get('v') : undefined;
    }
  }
  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) {
    throw new MusicError('Envie o link HTTPS de um vídeo do YouTube.');
  }
  return new URL(`https://www.youtube.com/watch?v=${id}`);
}

export class Music<Room extends VoiceRoom> {
  constructor(private readonly player: VoicePlayer<Room>) {}

  async play(room: Room, link: string): Promise<void> {
    await this.player.play(room, youtubeVideoUrl(link));
  }

  control(room: Room, action: PlaybackAction): void {
    if (this.player.activeChannel(room.serverId) !== room.channelId) {
      throw new MusicError('Entre no canal de voz em que o bot está tocando.');
    }

    if (!this.player.control(room.serverId, action)) {
      throw new MusicError('A reprodução não está no estado necessário para esse comando.');
    }
  }
}
