const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('announce')
    .setDescription('Send an announcement to a channel')
    .addStringOption(o => o.setName('message').setDescription('Announcement text').setRequired(true))
    .addChannelOption(o => o.setName('channel').setDescription('Target channel (defaults to current)'))
    .addBooleanOption(o => o.setName('ping').setDescription('Ping @everyone?'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const message = interaction.options.getString('message');
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    const ping = interaction.options.getBoolean('ping') ?? false;

    const embed = new EmbedBuilder()
      .setTitle('📢 Announcement')
      .setDescription(message)
      .setColor(0x5865F2)
      .setFooter({ text: `Announced by ${interaction.user.tag}` })
      .setTimestamp();

    await channel.send({ content: ping ? '@everyone' : '', embeds: [embed] });
    await interaction.reply({ content: `✅ Announcement sent to ${channel}`, ephemeral: true });
  },
};