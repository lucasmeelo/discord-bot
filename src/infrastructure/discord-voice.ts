import {
  AudioPlayerStatus, VoiceConnectionStatus, createAudioPlayer, createAudioResource,
  entersState, joinVoiceChannel,
  type AudioPlayer, type VoiceConnection,
} from '@discordjs/voice';
import type { VoiceChannel } from 'discord.js';
import { openYouTubeAudio } from './youtube-audio.js';
import { MusicError, type PlaybackAction, type VoicePlayer, type VoiceRoom } from '../application/music.js';

export type DiscordRoom = VoiceRoom & { channel: VoiceChannel };

type Session = {
  connection: VoiceConnection;
  player: AudioPlayer;
  channelId: string;
  audio?: ReturnType<typeof openYouTubeAudio>;
};

export class DiscordVoice implements VoicePlayer<DiscordRoom> {
  private readonly sessions = new Map<string, Session>();

  activeChannel(serverId: string): string | undefined {
    return this.sessions.get(serverId)?.channelId;
  }

  async play(room: DiscordRoom, videoUrl: URL): Promise<void> {
    const { serverId, channelId, channel } = room;
    if (this.sessions.has(serverId)) {
      throw new MusicError('Já existe uma reprodução neste servidor. Use /parar no canal do bot.');
    }

    const player = createAudioPlayer();
    const connection = joinVoiceChannel({
      guildId: serverId,
      channelId,
      adapterCreator: channel.guild.voiceAdapterCreator,
      selfDeaf: true,
    });
    const session: Session = { connection, player, channelId };
    this.sessions.set(serverId, session);

    const close = () => this.close(serverId, session);
    const fail = (error: Error) => {
      console.error('Falha no áudio:', error);
      close();
    };

    player.on(AudioPlayerStatus.Idle, close);
    player.on('error', fail);
    connection.on('error', fail);
    connection.on(VoiceConnectionStatus.Disconnected, close);
    connection.on(VoiceConnectionStatus.Destroyed, close);

    try {
      await entersState(connection, VoiceConnectionStatus.Ready, 15_000);
      if (!connection.subscribe(player)) throw new Error('Conexão de voz indisponível.');
      session.audio = openYouTubeAudio(videoUrl);
      player.play(createAudioResource(session.audio.stream));
      await entersState(player, AudioPlayerStatus.Playing, 25_000);
    } catch (error) {
      close();
      if (this.sessions.has(serverId)) throw new MusicError('A reprodução anterior foi encerrada.');
      console.error('Falha ao iniciar áudio:', error);
      throw new MusicError('Não consegui tocar este vídeo. Confira o link, o yt-dlp, o FFmpeg e as permissões de voz.');
    }
  }

  control(serverId: string, action: PlaybackAction): boolean {
    const session = this.sessions.get(serverId);
    if (!session) return false;

    switch (action) {
      case 'pausar': return session.player.pause();
      case 'continuar': return session.player.unpause();
      case 'parar':
        this.close(serverId, session);
        return true;
    }
  }

  private close(serverId: string, session: Session): void {
    if (this.sessions.get(serverId) !== session) return;
    this.sessions.delete(serverId);
    session.player.stop(true);
    session.audio?.close();
    if (session.connection.state.status !== VoiceConnectionStatus.Destroyed) {
      session.connection.destroy();
    }
  }
}
