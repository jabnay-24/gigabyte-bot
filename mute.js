const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Mute or unmute a member (requires a Muted role)')
    .addSubcommand(s => s.setName('add').setDescription('Mute a member')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
      .addStringOption(o => o.setName('reason').setDescription('Reason')))
    .addSubcommand(s => s.setName('remove').setDescription('Unmute a member')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const member = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    // Find or create "Muted" role
    let mutedRole = interaction.guild.roles.cache.find(r => r.name === 'Muted');
    if (!mutedRole) {
      mutedRole = await interaction.guild.roles.create({
        name: 'Muted',
        color: '#808080',
        reason: 'Auto-created by bot for muting',
      });
      // Deny send messages in all channels
      interaction.guild.channels.cache.forEach(async channel => {
        await channel.permissionOverwrites.create(mutedRole, { SendMessages: false, Speak: false }).catch(() => {});
      });
    }

    if (sub === 'add') {
      await member.roles.add(mutedRole, reason);
      await interaction.reply({ content: `🔇 **${member.user.tag}** has been muted.\n📝 Reason: ${reason}` });
    } else {
      await member.roles.remove(mutedRole);
      await interaction.reply({ content: `🔊 **${member.user.tag}** has been unmuted.` });
    }
  },
};