require('dotenv').config();
const { Client, GatewayIntentBits, REST, Routes } = require('discord.js');
const { joinVoiceChannel, getVoiceConnection } = require('@discordjs/voice');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

client.once('ready', () => {
  console.log(`Ready! Logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const { commandName } = interaction;

  if (commandName === 'ping') {
    await interaction.reply('Pong!');
  } else if (commandName === 'help') {
    await interaction.reply('Available commands: /ping, /help, /join, /leave');
  } else if (commandName === 'join') {
    const member = interaction.member;
    if (member && member.voice.channel) {
      const channel = member.voice.channel;
      joinVoiceChannel({
        channelId: channel.id,
        guildId: channel.guild.id,
        adapterCreator: channel.guild.voiceAdapterCreator,
      });
      await interaction.reply(`Joined voice channel: ${channel.name}`);
    } else {
      await interaction.reply('You need to join a voice channel first!');
    }
  } else if (commandName === 'leave') {
    const connection = getVoiceConnection(interaction.guildId);
    if (connection) {
      connection.destroy();
      await interaction.reply('Left the voice channel.');
    } else {
      await interaction.reply('I am not in a voice channel.');
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
