const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member')
    .addUserOption(o => o.setName('user').setDescription('User to kick').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason'))
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

  async execute(interaction) {
    const user = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    await user.kick(reason);
    await interaction.reply({ content: `✅ **${user.user.tag}** has been kicked.\n📝 Reason: ${reason}` });
  },
};