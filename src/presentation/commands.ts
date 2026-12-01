import { SlashCommandBuilder } from 'discord.js';

export const commands = {
  ping: new SlashCommandBuilder()
    .setName('ping').setDescription('Mostra a latência com o Discord.'),
  avatar: new SlashCommandBuilder()
    .setName('avatar').setDescription('Mostra o seu avatar ou o de outro usuário.')
    .addUserOption((option) => option.setName('usuario').setDescription('Usuário do avatar.')),
  tocar: new SlashCommandBuilder()
    .setName('tocar').setDescription('Toca o áudio de um vídeo do YouTube.')
    .addStringOption((option) => option
      .setName('link').setDescription('Link HTTPS do vídeo do YouTube.').setRequired(true)),
  pausar: new SlashCommandBuilder()
    .setName('pausar').setDescription('Pausa a música.'),
  continuar: new SlashCommandBuilder()
    .setName('continuar').setDescription('Continua a música pausada.'),
  parar: new SlashCommandBuilder()
    .setName('parar').setDescription('Para a música e sai do canal.'),
};
