/**
 * Clawdbot Discord Integration - Suno Music Skill
 * 自动处理音乐生成请求
 */

const SunoAPIClient = require('/usr/lib/node_modules/clawdbot/skills/suno-music/scripts/suno_client');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// 配置
const SUNO_API_KEY = 'da589024bf510e107ac2112f624e17fc';
const client = new SunoAPIClient(SUNO_API_KEY);

// 临时文件目录
const TEMP_DIR = path.join('/usr/lib/node_modules/clawdbot/skills/suno-music', 'temp');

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
 */
async function downloadAudio(url, filename) {
  const filePath = path.join(TEMP_DIR, filename);
  const writer = fs.createWriteStream(filePath);

  const response = await axios({
    url,
    method: 'GET',
    responseType: 'stream',
    timeout: 60000
  });

  response.data.pipe(writer);

  return new Promise((resolve, reject) => {
    writer.on('finish', () => resolve(filePath));
    writer.on('error', reject);
  });
}

/**
 * 创建 Discord Embed
 */
function createMusicEmbed(track, prompt) {
  const minutes = Math.floor(track.duration / 60);
  const seconds = String(Math.floor(track.duration % 60)).padStart(2, '0');

  return {
    color: 0x5865F2,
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
    footer: {
      text: `提示词: ${prompt.substring(0, 40)}${prompt.length > 40 ? '...' : ''} • Suno Music Skill`
    },
    timestamp: new Date().toISOString()
  };
}

/**
 * 提取提示词
 */
function extractPrompt(content) {
  // 移除各种触发关键词
  const triggers = [
    '生成一首歌',
    '生成一首',
    '帮我写首',
    '创作音乐',
    'AI生成',
    'suno',
    '音乐生成'
  ];

  let cleaned = content;
  triggers.forEach(trigger => {
    cleaned = cleaned.replace(new RegExp(trigger, 'gi'), '');
  });

  // 保留逗号等标点，只移除多余的空白
  cleaned = cleaned.trim().replace(/\s+/g, ' ');

  return cleaned || null;
}

/**
 * 检测是否应该触发
 */
function shouldTrigger(content) {
  const triggers = [
    '生成一首歌',
    '生成一首',
    '帮我写首',
    '创作音乐',
    'AI生成',
    'suno'
  ];

  // 检查是否包含触发词
  const hasTrigger = triggers.some(trigger => content.toLowerCase().includes(trigger.toLowerCase()));

  // 检查是否包含音乐相关关键词
  const musicKeywords = ['歌曲', '歌', '音乐', 'music', 'song', '旋律', '节奏'];
  const hasMusicKeyword = musicKeywords.some(keyword => content.includes(keyword));

  return hasTrigger || (hasMusicKeyword && content.length > 10);
}

/**
 * 处理 Discord 消息
 * @param {Object} message - Discord 消息对象
 * @param {Function} reply - 回复函数 (content, options) => Promise
 */
async function handleMusicGeneration(message, reply) {
  const content = message.content || message;

  // 检查是否应该触发
  if (!shouldTrigger(content)) {
    return { handled: false };
  }

  try {
    // 1. 提取提示词
    const prompt = extractPrompt(content);
    if (!prompt || prompt.length < 3) {
      await reply('请告诉我你想生成什么风格的歌曲？\n\n例如："生成一首歌，阳光下的乡村英文歌曲，男声，欢快的节奏"');
      return { handled: true };
    }

    console.log(`[Suno Music] 触发音乐生成: ${prompt}`);

    // 2. 发送初始回复
    const loadingMsg = await reply(
      `🎵 **正在生成音乐...**\n` +
      `📝 提示词: ${prompt}\n` +
      `⏳ 预计等待时间: 1-2 分钟\n\n` +
      `_生成完成后会自动发送音频文件，请耐心等待..._`
    );

    // 保存原始回复函数
    const originalReply = loadingMsg ? null : reply;
    const updateLoading = async (text) => {
      if (loadingMsg && loadingMsg.edit) {
        try {
          await loadingMsg.edit(text);
        } catch (e) {
          // 消息可能已被删除
        }
      }
    };

    // 3. 创建任务
    const taskId = await client.generateMusic({
      prompt: prompt,
      customMode: false,
      instrumental: false,
      model: 'V4_5'
    });

    console.log(`[Suno Music] 任务已创建: ${taskId}`);

    // 4. 轮询查询
    const result = await client.waitForCompletion(
      taskId,
      180,
      10000,
      (status, elapsed) => {
        // 每 30 秒更新一次进度
        if (elapsed % 30 === 0 && elapsed > 0) {
          const statusText = `⏳ ${status === 'PENDING' ? '排队中' : status === 'GENERATING' ? '生成中' : '处理中'} | ⏱️ 已用时 ${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;
          updateLoading(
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
      const filename = `suno_${Date.now()}_${track.id.substring(0, 8)}.mp3`;

      console.log(`[Suno Music] 下载音频文件: ${filename}`);
      const audioPath = await downloadAudio(track.audio_url, filename);

      // 6. 删除加载消息并发送结果
      if (loadingMsg && loadingMsg.delete) {
        await loadingMsg.delete().catch(() => {});
      }

      // 发送 Embed + 音频附件
      const embed = createMusicEmbed(track, prompt);

      await reply({
        content: '🎉 **音乐生成完成！**',
        embeds: [embed],
        files: [{
          attachment: audioPath,
          name: `${track.title}.mp3`,
          description: `AI生成的音乐: ${track.title}`
        }]
      });

      console.log(`[Suno Music] 音乐已发送: ${track.title}`);

      // 清理临时文件
      setTimeout(() => {
        try {
          if (fs.existsSync(audioPath)) {
            fs.unlinkSync(audioPath);
            console.log(`[Suno Music] 已清理临时文件: ${filename}`);
          }
        } catch (err) {
          console.warn(`[Suno Music] 清理临时文件失败: ${err.message}`);
        }
      }, 60000);

      return { handled: true, success: true };

    } else {
      await updateLoading('⚠️ 生成完成但没有返回数据，请稍后重试');
      return { handled: true, success: false };
    }

  } catch (error) {
    console.error('[Suno Music] 音乐生成失败:', error);

    let errorMsg = `❌ 生成失败: ${error.message}`;
    if (error.message.includes('429') || error.message.includes('credits')) {
      errorMsg += '\n\n💡 配额不足，请联系管理员充值';
    } else if (error.message.includes('timeout')) {
      errorMsg += '\n\n💡 生成超时，但任务可能仍在进行中';
    }

    await reply(errorMsg);
    return { handled: true, success: false };
  }
}

// 导出
module.exports = {
  handleMusicGeneration,
  shouldTrigger,
  extractPrompt
};

// 导出技能元数据
module.exports.meta = {
  name: 'suno-music',
  description: 'AI 音乐生成技能 - 使用 SunoAPI 生成音乐',
  triggers: ['生成一首歌', '生成一首', '帮我写首', '创作音乐', 'AI生成', 'suno'],
  version: '1.0.0',
  author: 'Clawdbot'
};
