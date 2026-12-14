
import "dotenv/config";

import {
  Client,
  Events,
  GatewayIntentBits
} from "discord.js";

// Environment configuration
const TOKEN = process.env.DISCORD_TOKEN;

if (!TOKEN) {
  console.error("ERROR: DISCORD_TOKEN is missing.");
  process.exit(1);
}

// Initialize Discord client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds
  ]
});

// Bot startup
client.once(Events.ClientReady, (readyClient) => {
  console.log("--------------------------------");
  console.log("FORTNITE AI COACH");
  console.log("--------------------------------");
  console.log(`Logged in as: ${readyClient.user.tag}`);
  console.log(`Servers: ${readyClient.guilds.cache.size}`);
  console.log("Status: ONLINE");
  console.log("--------------------------------");
});

// Slash command handler
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    // PING COMMAND
    if (interaction.commandName === "ping") {
      const latency = client.ws.ping;

      await interaction.reply({
        content: `Pong! Bot latency: ${latency}ms`,
        ephemeral: true
      });
    }

    // HELP COMMAND
    if (interaction.commandName === "help") {
      await interaction.reply({
        content:
          "**FORTNITE AI COACH COMMANDS**\n\n" +
          "`/ping` - Check bot connection\n" +
          "`/help` - View available commands\n\n" +
          "AI coaching modules are under development.",
        ephemeral: true
      });
    }

  } catch (error) {
    console.error("Command error:", error);

    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: "An error occurred. Please try again.",
        ephemeral: true
      });
    }
  }
});

// Connection error handling
client.on(Events.Error, (error) => {
  console.error("Discord client error:", error);
});

// Login
client.login(TOKEN).catch((error) => {
  console.error("Discord login failed:", error);
  process.exit(1);
});
