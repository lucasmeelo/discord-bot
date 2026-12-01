import { REST, Routes } from 'discord.js';
import { requireEnv } from './env.js';
import { commands } from './presentation/commands.js';

const rest = new REST({ version: '10' }).setToken(requireEnv('DISCORD_TOKEN'));
const applicationId = requireEnv('DISCORD_CLIENT_ID');
const guildId = requireEnv('DISCORD_GUILD_ID');

await rest.put(Routes.applicationGuildCommands(applicationId, guildId), {
  body: Object.values(commands).map((command) => command.toJSON()),
});

console.log('Comandos registrados no servidor de teste.');
