
import "dotenv/config";

import {
  Client,
  Events,
  GatewayIntentBits,
  PermissionFlagsBits
} from "discord.js";

import {
  joinVoiceChannel,
  getVoiceConnection,
  entersState,
  VoiceConnectionStatus
} from "@discordjs/voice";

const TOKEN = process.env.DISCORD_TOKEN;

if (!TOKEN) {
  console.error("ERROR: DISCORD_TOKEN is missing.");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

client.once(Events.ClientReady, (readyClient) => {
  console.log("--------------------------------");
  console.log("FORTNITE AI COACH ONLINE");
  console.log("--------------------------------");
  console.log(`Logged in as: ${readyClient.user.tag}`);
  console.log(`Servers: ${readyClient.guilds.cache.size}`);
  console.log("Voice support: READY");
  console.log("--------------------------------");
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    if (interaction.commandName === "ping") {
      await interaction.reply({
        content: `Pong! Latency: ${client.ws.ping}ms`,
        ephemeral: true
      });
      return;
    }

    if (interaction.commandName === "help") {
      await interaction.reply({
        content:
          "**FORTNITE AI COACH**\n\n" +
          "`/ping` - Check bot connection\n" +
          "`/help` - Show commands\n" +
          "`/join` - Join your voice channel\n" +
          "`/leave` - Leave your voice channel\n\n" +
          "AI coaching and voice features are being developed.",
        ephemeral: true
      });
      return;
    }

    if (interaction.commandName === "join") {
      if (!interaction.guild || !interaction.guildId) {
        await interaction.reply({
          content: "Use this command inside your server.",
          ephemeral: true
        });
        return;
      }

      const member = await interaction.guild.members.fetch(
        interaction.user.id
      );

      const channel = member.voice.channel;

      if (!channel) {
        await interaction.reply({
          content: "Join a voice channel first, then use /join.",
          ephemeral: true
        });
        return;
      }

      const permissions = channel.permissionsFor(client.user);

      if (
        !permissions?.has(PermissionFlagsBits.Connect) ||
        !permissions?.has(PermissionFlagsBits.Speak)
      ) {
        await interaction.reply({
          content: "I need Connect and Speak permissions in that channel.",
          ephemeral: true
        });
        return;
      }

      await interaction.deferReply({ ephemeral: true });

      const connection = joinVoiceChannel({
        channelId: channel.id,
        guildId: interaction.guildId,
        adapterCreator: interaction.guild.voiceAdapterCreator,
        selfDeaf: true,
        selfMute: false
      });

      try {
        await entersState(
          connection,
          VoiceConnectionStatus.Ready,
          20000
        );

        await interaction.editReply(
          `I'm connected to **${channel.name}**!`
        );
      } catch (error) {
        connection.destroy();
        throw error;
      }

      return;
    }

    if (interaction.commandName === "leave") {
      if (!interaction.guildId) {
        await interaction.reply({
          content: "Use this command inside your server.",
          ephemeral: true
        });
        return;
      }

      const connection = getVoiceConnection(interaction.guildId);

      if (!connection) {
        await interaction.reply({
          content: "I'm not currently in a voice channel.",
          ephemeral: true
        });
        return;
      }

      connection.destroy();

      await interaction.reply({
        content: "I've left the voice channel.",
        ephemeral: true
      });
      return;
    }

  } catch (error) {
    console.error("Command error:", error);

    const reply = {
      content: "Something went wrong. Check the hosting logs.",
      ephemeral: true
    };

    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(reply).catch(() => {});
    } else {
      await interaction.reply(reply).catch(() => {});
    }
  }
});

client.on(Events.Error, (error) => {
  console.error("Discord client error:", error);
});

client.login(TOKEN).catch((error) => {
  console.error("Discord login failed:", error);
  process.exit(1);
});
);
