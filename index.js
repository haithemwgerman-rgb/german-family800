import { Client, GatewayIntentBits, PermissionFlagsBits, ChannelType } from "discord.js";
import dotenv from "dotenv";
dotenv.config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
});

client.once("ready", async () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  const guild = await client.guilds.fetch(process.env.GUILD_ID);
  await guild.fetch();

  console.log("🧹 Deleting old channels and roles...");
  for (const ch of guild.channels.cache.values()) await ch.delete().catch(() => {});
  for (const role of guild.roles.cache.values()) {
    if (!role.managed && role.name !== "@everyone") await role.delete().catch(() => {});
  }

  console.log("🎨 Creating roles...");
  const rolesData = [
    { name: "Founder", color: "#e74c3c", perms: [PermissionFlagsBits.Administrator] },
    { name: "Vice Founder", color: "#e67e22", perms: [PermissionFlagsBits.ManageGuild, PermissionFlagsBits.ManageRoles] },
    { name: "Manager", color: "#9b59b6", perms: [PermissionFlagsBits.ManageRoles, PermissionFlagsBits.ManageChannels] },
    { name: "Senior Admin", color: "#2980b9", perms: [PermissionFlagsBits.KickMembers, PermissionFlagsBits.ManageChannels] },
    { name: "Admin", color: "#27ae60", perms: [PermissionFlagsBits.ModerateMembers, PermissionFlagsBits.ManageMessages] },
    { name: "Moderator+", color: "#f1c40f", perms: [PermissionFlagsBits.MuteMembers, PermissionFlagsBits.ManageMessages] },
    { name: "Moderator", color: "#f39c12", perms: [PermissionFlagsBits.MuteMembers] },
    { name: "Helper+", color: "#2ecc71" },
    { name: "Helper", color: "#58d68d" },
    { name: "Trial Staff", color: "#bdc3c7" },
    { name: "Bot Manager", color: "#34495e", perms: [PermissionFlagsBits.ManageWebhooks] },
    { name: "German Family Member", color: "#95a5a6" },
    // العائلة (رمزية)
    { name: "الجد", color: "#6e2c00" },
    { name: "الجدة", color: "#935116" },
    { name: "الأب", color: "#2c3e50" },
    { name: "الأم", color: "#ffb6c1" },
    { name: "الخال", color: "#8e44ad" },
    { name: "الخالة", color: "#be90d4" },
    { name: "العم", color: "#d35400" },
    { name: "العمة", color: "#a04000" },
    { name: "الأخ الكبير", color: "#5dade2" },
    { name: "الأخ الأوسط", color: "#58d68d" },
    { name: "الأخ الصغير", color: "#bb8fce" },
    { name: "الابن الكبير", color: "#2874a6" },
    { name: "الابن الأوسط", color: "#45b39d" },
    { name: "الابن الصغير", color: "#a569bd" },
    { name: "German Baby", color: "#f8f9f9" }
  ];

  const createdRoles = {};
  for (const roleData of rolesData.reverse()) {
    const role = await guild.roles.create({
      name: roleData.name,
      color: roleData.color,
      permissions: roleData.perms || [],
    });
    createdRoles[roleData.name] = role;
  }

  console.log("🏗️ Creating categories and channels...");

  const everyone = guild.roles.everyone;
  const member = createdRoles["German Family Member"];
  const adminRoles = [
    createdRoles["Admin"], createdRoles["Senior Admin"], createdRoles["Manager"],
    createdRoles["Vice Founder"], createdRoles["Founder"]
  ];
  const modRoles = [
    createdRoles["Moderator"], createdRoles["Moderator+"], createdRoles["Admin"],
    createdRoles["Senior Admin"], createdRoles["Manager"], createdRoles["Vice Founder"], createdRoles["Founder"]
  ];

  // Helper function
  const createCategory = async (name, overwrites = []) => {
    return await guild.channels.create({
      name,
      type: ChannelType.GuildCategory,
      permissionOverwrites: overwrites,
    });
  };

  const createText = async (category, name, overwrites = []) => {
    return await guild.channels.create({
      name,
      type: ChannelType.GuildText,
      parent: category.id,
      permissionOverwrites: overwrites,
    });
  };

  const createVoice = async (category, name, overwrites = []) => {
    return await guild.channels.create({
      name,
      type: ChannelType.GuildVoice,
      parent: category.id,
      permissionOverwrites: overwrites,
    });
  };

  // 🧾 التفعيل
  const activation = await createCategory("🧾 قسم التسجيل والتفعيل", [
    { id: everyone.id, allow: [PermissionFlagsBits.ViewChannel] },
    { id: member.id, deny: [PermissionFlagsBits.ViewChannel] }
  ]);
  await createText(activation, "🧾│تفعيل-العضوية");
  await createText(activation, "📋│طلبات-الانضمام");
  await createText(activation, "📢│إعلان-القبول");

  // 👑 الإدارة العليا
  const founders = await createCategory("👑 قسم المؤسس والإدارة العليا", [
    { id: everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
    ...adminRoles.map(r => ({ id: r.id, allow: [PermissionFlagsBits.ViewChannel] }))
  ]);
  await createText(founders, "📜│إعلانات-الإدارة");
  await createText(founders, "🧠│نقاشات-الإدارة");
  await createText(founders, "🧾│سجلات-الترقيات");
  await createText(founders, "🚨│بلاغات-وملاحظات");

  // 💼 التنظيم والإشراف
  const moderation = await createCategory("💼 قسم التنظيم والإشراف", [
    { id: everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
    ...modRoles.map(r => ({ id: r.id, allow: [PermissionFlagsBits.ViewChannel] }))
  ]);
  await createText(moderation, "🧩│مهام-الإداريين");
  await createText(moderation, "📊│تقييمات-النشاط");
  await createText(moderation, "📁│ارشيف-المخالفات");

  // 👨‍👩‍👧‍👦 العائلة
  const family = await createCategory("👨‍👩‍👧‍👦 قسم العائلة الرسمي", [
    { id: member.id, allow: [PermissionFlagsBits.ViewChannel] },
    { id: everyone.id, deny: [PermissionFlagsBits.ViewChannel] }
  ]);
  await createText(family, "🏡│قوانين-العائلة");
  await createText(family, "📰│أخبار-العائلة");
  await createText(family, "💬│شات-العائلة");
  await createText(family, "🎉│الفعاليات-والاحتفالات");
  await createText(family, "🧭│اقتراحاتكم");

  // 😎 الترفيه
  const fun = await createCategory("😎 قسم الترفيه", [
    { id: member.id, allow: [PermissionFlagsBits.ViewChannel] },
    { id: everyone.id, deny: [PermissionFlagsBits.ViewChannel] }
  ]);
  await createText(fun, "🤣│النكت-والفرفشة");
  await createText(fun, "📸│صوركم-الأسطورية");
  await createText(fun, "🎵│ميوزك-بوت");
  await createText(fun, "🎮│ألعاب-وتحديات");

  // 🔊 الصوت
  const voice = await createCategory("🔊 قسم الصوت", [
    { id: member.id, allow: [PermissionFlagsBits.ViewChannel] },
    { id: everyone.id, deny: [PermissionFlagsBits.ViewChannel] }
  ]);
  await createVoice(voice, "🎤│جلسة-العائلة");
  await createVoice(voice, "🗣️│اجتماع-الادارة");
  await createVoice(voice, "🎧│سهرات-وترفيه");

  // 💎 VIP
  const vip = await createCategory("💎 قسم خاص VIP", [
    { id: createdRoles["Founder"].id, allow: [PermissionFlagsBits.ViewChannel] },
    { id: createdRoles["Vice Founder"].id, allow: [PermissionFlagsBits.ViewChannel] },
    { id: everyone.id, deny: [PermissionFlagsBits.ViewChannel] }
  ]);
  await createText(vip, "💎│الملف-الملكي");
  await createText(vip, "👑│مكتب-المؤسس");

  console.log("✅ German Family server setup complete! 🇩🇪");
});

client.login(process.env.TOKEN);
