/**
 * Discord 集成示例 - Suno Music Skill
 * 展示如何在 Discord bot 中集成音乐生成功能
 */

const SunoAPIClient = require('./scripts/suno_client');

// 配置
const API_KEY = process.env.SUNO_API_KEY;
const client = new SunoAPIClient(API_KEY);

/**
 * Discord 消息处理函数
 * @param {Object} message - Discord 消息对象
 */
async function handleDiscordMessage(message) {
  const content = message.content.trim();

  // 触发关键词检测
  const triggers = ['生成一首', '帮我写首歌', '创作音乐', 'AI生成'];
  const shouldTrigger = triggers.some(trigger => content.includes(trigger));

  if (!shouldTrigger) {
    return; // 不处理
  }

  try {
    // 1. 提取提示词
    const prompt = extractPrompt(content);
    if (!prompt) {
      return message.reply('请告诉我你想生成什么风格的歌曲？例如："生成一首周杰伦风格的R&B"');
    }

    // 2. 发送初始回复
    const loadingMsg = await message.channel.send(
      `🎵 正在生成音乐...\n` +
      `📝 提示词: ${prompt}\n` +
      `⏳ 预计等待时间: 1-2 分钟`
    );

    // 3. 创建任务
    const taskId = await client.generateMusic({
      prompt: prompt,
      customMode: false,  // 简单模式
      instrumental: false,
      model: 'V4_5'
    });

    // 4. 轮询查询（在后台）
    const result = await client.waitForCompletion(
      taskId,
      180,
      10000,
      (status, elapsed) => {
        // 每 30 秒更新一次进度
        if (elapsed % 30 === 0 && elapsed > 0) {
          loadingMsg.edit(
            `🎵 正在生成音乐...\n` +
            `📝 提示词: ${prompt}\n` +
            `${SunoAPIClient.formatStatus(status, elapsed)}`
          );
        }
      }
    );

    // 5. 发送结果
    if (result && result.data && result.data.length > 0) {
      const embed = createMusicEmbed(result.data, prompt);
      await loadingMsg.delete();
      await message.channel.send({ embeds: [embed] });
    } else {
      await loadingMsg.edit('⚠️ 生成完成但没有返回数据，请稍后重试');
    }

  } catch (error) {
    console.error('音乐生成失败:', error);
    await message.reply(`❌ 生成失败: ${error.message}`);
  }
}

/**
 * 从用户消息中提取提示词
 */
function extractPrompt(content) {
  // 移除触发关键词
  const cleaned = content
    .replace(/生成一首|帮我写首|创作音乐|AI生成/g, '')
    .trim();

  return cleaned || null;
}

/**
 * 创建 Discord 嵌入消息
 */
function createMusicEmbed(tracks, prompt) {
  const track = tracks[0]; // 使用第一首歌

  return {
    color: 0x5865F2, // Discord 蓝色
    title: '🎵 音乐生成成功',
    description: `**${track.title}**\n${track.tags}`,
    fields: [
      {
        name: '⏱️ 时长',
        value: `${Math.floor(track.duration / 60)}:${String(Math.floor(track.duration % 60)).padStart(2, '0')}`,
        inline: true
      },
      {
        name: '🎼 风格',
        value: track.tags,
        inline: true
      },
      {
        name: '🔗 下载链接',
        value: `[点击下载](${track.audio_url})`,
        inline: false
      }
    ],
    footer: {
      text: `提示词: ${prompt.substring(0, 50)}${prompt.length > 50 ? '...' : ''} • Suno Music Skill`
    },
    timestamp: new Date().toISOString()
  };
}

// 导出
module.exports = { handleDiscordMessage };

// 使用示例:
/*
// 在你的 Discord bot 中:
const { Client, GatewayIntentBits } = require('discord.js');
const { handleDiscordMessage } = require('./discord-integration');

const discordClient = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

discordClient.on('messageCreate', async (message) => {
  if (message.author.bot) return; // 忽略机器人消息
  await handleDiscordMessage(message);
});

discordClient.login('YOUR_DISCORD_BOT_TOKEN');
*/
