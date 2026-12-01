import {
  ChannelType, EmbedBuilder, MessageFlags, type ChatInputCommandInteraction,
} from 'discord.js';
import { MusicError, type Music } from '../application/music.js';
import type { DiscordRoom } from '../infrastructure/discord-voice.js';

const controlReplies = {
  pausar: 'Música pausada.',
  continuar: 'Reprodução retomada.',
  parar: 'Música encerrada.',
};

function voiceRoom(interaction: ChatInputCommandInteraction): DiscordRoom {
  if (!interaction.inCachedGuild()) throw new MusicError('Use esse comando em um servidor.');
  const channel = interaction.member.voice.channel;
  if (channel?.type !== ChannelType.GuildVoice) {
    throw new MusicError('Entre em um canal de voz do servidor.');
  }
  return { serverId: interaction.guildId, channelId: channel.id, channel };
}

export async function handleInteraction(
  interaction: ChatInputCommandInteraction,
  music: Music<DiscordRoom>,
): Promise<void> {
  try {
    switch (interaction.commandName) {
      case 'ping':
        await interaction.reply(`Latência do gateway: ${interaction.client.ws.ping} ms.`);
        break;
      case 'avatar': {
        const user = interaction.options.getUser('usuario') ?? interaction.user;
        const image = user.displayAvatarURL({ size: 1024 });
        const embed = new EmbedBuilder().setTitle(`Avatar de ${user.username}`).setURL(image).setImage(image);
        await interaction.reply({ embeds: [embed] });
        break;
      }
      case 'tocar': {
        const room = voiceRoom(interaction);
        const link = interaction.options.getString('link', true);
        await interaction.deferReply();
        await music.play(room, link);
        await interaction.editReply('Reprodução iniciada.');
        break;
      }
      case 'pausar':
      case 'continuar':
      case 'parar': {
        const action = interaction.commandName;
        music.control(voiceRoom(interaction), action);
        await interaction.reply(controlReplies[action]);
        break;
      }
    }
  } catch (error) {
    if (!(error instanceof MusicError)) console.error(error);
    const content = error instanceof MusicError ? error.message : 'O comando falhou.';
    if (interaction.deferred) await interaction.editReply(content);
    else if (!interaction.replied) await interaction.reply({ content, flags: MessageFlags.Ephemeral });
  }
}
