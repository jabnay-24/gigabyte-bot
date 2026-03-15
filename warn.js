const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

// In-memory store (resets on restart — see note below for persistent option)
const warnings = new Map();

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member or view warnings')
    .addSubcommand(s => s.setName('add').setDescription('Add a warning')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
      .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('View warnings')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .addSubcommand(s => s.setName('clear').setDescription('Clear all warnings')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const user = interaction.options.getUser('user');
    const key = `${interaction.guild.id}-${user.id}`;

    if (sub === 'add') {
      const reason = interaction.options.getString('reason');
      if (!warnings.has(key)) warnings.set(key, []);
      warnings.get(key).push({ reason, date: new Date().toISOString(), mod: interaction.user.tag });
      const count = warnings.get(key).length;
      await interaction.reply({ content: `⚠️ **${user.tag}** has been warned. Total warnings: **${count}**\n📝 Reason: ${reason}` });

    } else if (sub === 'list') {
      const userWarnings = warnings.get(key) || [];
      if (!userWarnings.length) return interaction.reply({ content: `✅ **${user.tag}** has no warnings.`, ephemeral: true });
      const embed = new EmbedBuilder()
        .setTitle(`⚠️ Warnings for ${user.tag}`)
        .setColor(0xFFA500)
        .setDescription(userWarnings.map((w, i) => `**${i+1}.** ${w.reason}\n🕒 ${w.date} | 👮 ${w.mod}`).join('\n\n'));
      await interaction.reply({ embeds: [embed] });

    } else if (sub === 'clear') {
      warnings.delete(key);
      await interaction.reply({ content: `🗑️ Cleared all warnings for **${user.tag}**.` });
    }
  },
};