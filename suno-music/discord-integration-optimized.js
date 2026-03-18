/**
 * Discord 集成 - 优化版（支持直接播放）
 * 下载音乐文件并作为 Discord 附件发送
 */

const SunoAPIClient = require('./scripts/suno_client');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// 配置
const API_KEY = process.env.SUNO_API_KEY;
const client = new SunoAPIClient(API_KEY);

// 临时文件目录
const TEMP_DIR = path.join(__dirname, 'temp');

/**
 * 确保临时目录存在
 */
function ensureTempDir() {
  if (!fs.existsSync(TEMP_DIR)) {
    fs.mkdirSync(TEMP_DIR, { recursive: true });
  }
}

/**
 * 下载音频文件
 * @param {string} url - 音频 URL
 * @param {string} filename - 保存的文件名
 * @returns {string} 本地文件路径
 */
async function downloadAudio(url, filename) {
  const filePath = path.join(TEMP_DIR, filename);

  console.log(`📥 下载音频: ${filename}`);

  const writer = fs.createWriteStream(filePath);
  const response = await axios({
    url,
    method: 'GET',
    responseType: 'stream',
    timeout: 60000
  });

  response.data.pipe(writer);

  return new Promise((resolve, reject) => {
    writer.on('finish', () => {
      console.log(`✅ 下载完成: ${filePath}`);
      resolve(filePath);
    });
    writer.on('error', reject);
  });
}

/**
 * 创建美观的 Discord Embed
 * @param {Object} track - 歌曲信息
 * @param {string} prompt - 提示词
 * @returns {Object} Discord Embed 对象
 */
function createMusicEmbed(track, prompt) {
  const minutes = Math.floor(track.duration / 60);
  const seconds = String(Math.floor(track.duration % 60)).padStart(2, '0');

  return {
    color: 0x5865F2, // Discord 蓝色
    title: '🎵 音乐生成成功',
    description: `**${track.title}**\n_${track.tags}_`,
    fields: [
      {
        name: '⏱️ 时长',
        value: `${minutes}:${seconds}`,
        inline: true
      },
      {
        name: '🎼 风格',
        value: track.tags.substring(0, 50) + (track.tags.length > 50 ? '...' : ''),
        inline: true
      },
      {
        name: '💡 提示',
        value: '点击下方播放按钮可直接收听！',
        inline: false
      }
    ],
    thumbnail: {
      url: track.image_url || null
    },
    footer: {
      text: `提示词: ${prompt.substring(0, 40)}${prompt.length > 40 ? '...' : ''} • Suno Music Skill`
    },
    timestamp: new Date().toISOString()
  };
}

/**
 * Discord 消息处理函数（优化版）
 * @param {Object} message - Discord 消息对象
 * @param {Object} channel - Discord 频道对象
 */
async function handleDiscordMessage(message, channel) {
  const content = message.content.trim();

  // 触发关键词检测
  const triggers = ['生成一首', '帮我写首', '创作音乐', 'AI生成'];
  const shouldTrigger = triggers.some(trigger => content.includes(trigger));

  if (!shouldTrigger) {
    return; // 不处理
  }

  try {
    // 1. 提取提示词
    const prompt = extractPrompt(content);
    if (!prompt) {
      return message.reply('请告诉我你想生成什么风格的歌曲？\n\n例如："生成一首周杰伦风格的R&B，关于雨天"');
    }

    // 2. 发送初始回复
    const loadingMsg = await message.reply(
      `🎵 **正在生成音乐...**\n` +
      `📝 提示词: ${prompt}\n` +
      `⏳ 预计等待时间: 1-2 分钟\n\n` +
      `_生成完成后会自动发送音频文件，请耐心等待..._`
    );

    // 3. 创建任务
    const taskId = await client.generateMusic({
      prompt: prompt,
      customMode: false,
      instrumental: false,
      model: 'V4_5'
    });

    console.log(`✅ 任务已创建: ${taskId}`);

    // 4. 轮询查询
    const result = await client.waitForCompletion(
      taskId,
      180,
      10000,
      (status, elapsed) => {
        // 每 30 秒更新一次进度
        if (elapsed % 30 === 0 && elapsed > 0) {
          const statusText = SunoAPIClient.formatStatus(status, elapsed);
          loadingMsg.edit(
            `🎵 **正在生成音乐...**\n` +
            `📝 提示词: ${prompt}\n` +
            `${statusText}\n\n` +
            `_生成中，请耐心等待..._`
          ).catch(() => {});
        }
      }
    );

    // 5. 下载音频文件
    if (result && result.data && result.data.length > 0) {
      ensureTempDir();

      // 只处理第一首歌
      const track = result.data[0];
      const filename = `suno_${track.id.substring(0, 8)}.mp3`;
      const audioPath = await downloadAudio(track.audio_url, filename);

      // 6. 删除加载消息并发送结果
      await loadingMsg.delete().catch(() => {});

      // 发送 Embed + 音频附件
      const embed = createMusicEmbed(track, prompt);

      await message.channel.send({
        content: '🎉 **音乐生成完成！**',
        embeds: [embed],
        files: [{
          attachment: audioPath,
          name: `${track.title}.mp3`,
          description: `AI生成的音乐: ${track.title}`
        }]
      });

      // 清理临时文件
      setTimeout(() => {
        try {
          fs.unlinkSync(audioPath);
          console.log(`🗑️ 已清理临时文件: ${filename}`);
        } catch (err) {
          console.warn(`清理临时文件失败: ${err.message}`);
        }
      }, 60000); // 1 分钟后清理

    } else {
      await loadingMsg.edit('⚠️ 生成完成但没有返回数据，请稍后重试');
    }

  } catch (error) {
    console.error('音乐生成失败:', error);

    const errorMsg = `❌ 生成失败: ${error.message}`;
    if (error.message.includes('429') || error.message.includes('credits')) {
      message.reply(`${errorMsg}\n\n💡 配额不足，请联系管理员充值`);
    } else if (error.message.includes('timeout')) {
      message.reply(`${errorMsg}\n\n💡 生成超时，但任务可能仍在进行中`);
    } else {
      message.reply(errorMsg);
    }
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

// 导出
module.exports = { handleDiscordMessage };

// 使用示例:
/*
// 在你的 Discord bot 中:
const { Client, GatewayIntentBits } = require('discord.js');
const { handleDiscordMessage } = require('./discord-integration-optimized');

const discordClient = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

discordClient.on('messageCreate', async (message) => {
  if (message.author.bot) return; // 忽略机器人消息
  await handleDiscordMessage(message, message.channel);
});

discordClient.login('YOUR_DISCORD_BOT_TOKEN');
*/
