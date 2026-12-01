import { Client, Events, GatewayIntentBits } from 'discord.js';
import { Music } from './application/music.js';
import { DiscordVoice } from './infrastructure/discord-voice.js';
import { handleInteraction } from './presentation/interactions.js';
import { requireEnv } from './env.js';

const music = new Music(new DiscordVoice());
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates],
});

client.once(Events.ClientReady, (bot) => console.log(`Online como ${bot.user.tag}`));
client.on(Events.Error, (error) => console.error('Falha no cliente Discord:', error));
client.on(Events.InteractionCreate, (interaction) => {
  if (interaction.isChatInputCommand()) {
    void handleInteraction(interaction, music).catch(console.error);
  }
});

await client.login(requireEnv('DISCORD_TOKEN'));
