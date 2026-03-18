/**
 * Suno Music Skill - 会话内直接处理版本
 * 在 Clawdbot 会话中直接处理音乐生成请求
 */

const SunoAPIClient = require('/usr/lib/node_modules/clawdbot/skills/suno-music/scripts/suno_client');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// 配置
const SUNO_API_KEY = 'da589024bf510e107ac2112f624e17fc';
const client = new SunoAPIClient(SUNO_API_KEY);
const TEMP_DIR = path.join('/usr/lib/node_modules/clawdbot/skills/suno-music', 'temp');

/**
 * 在会话中处理音乐生成（带自动发送）
 * @param {string} prompt - 提示词
 * @param {Function} sendMessage - 发送消息函数 (content, filePath) => Promise
 */
async function generateMusicInSession(prompt, sendMessage) {
  const taskId = Math.random().toString(36).substring(7);
  console.log(`[${taskId}] 🎵 开始音乐生成: ${prompt}`);

  try {
    // 1. 立即回复用户
    await sendMessage(
      `🎵 **正在生成音乐...**\n\n` +
      `📝 提示词: ${prompt}\n` +
      `⏳ 预计等待时间: 1-2 分钟\n\n` +
      `_生成中，请稍候..._`
    );
    console.log(`[${taskId}] ✅ 已发送初始回复`);

    // 2. 创建任务
    console.log(`[${taskId}] 📝 创建 SunoAPI 任务...`);
    const sunoTaskId = await client.generateMusic({
      prompt: prompt,
      customMode: false,
      instrumental: false,
      model: 'V4_5'
    });
    console.log(`[${taskId}] ✅ SunoAPI 任务已创建: ${sunoTaskId}`);

    // 3. 轮询查询
    console.log(`[${taskId}] 🔄 开始轮询查询...`);
    const result = await client.waitForCompletion(
      sunoTaskId,
      180,
      10000,
      (status, elapsed) => {
        const statusText = SunoAPIClient.formatStatus(status, elapsed);
        console.log(`[${taskId}] ${statusText}`);
      }
    );
    console.log(`[${taskId}] ✅ 轮询查询完成`);

    // 4. 下载音频
    if (!fs.existsSync(TEMP_DIR)) {
      fs.mkdirSync(TEMP_DIR, { recursive: true });
    }

    const track = result.data[0];
    const filename = `suno_${Date.now()}_${track.id.substring(0, 8)}.mp3`;
    const filePath = path.join(TEMP_DIR, filename);

    console.log(`[${taskId}] 📥 下载音频文件: ${filename}`);
    const writer = fs.createWriteStream(filePath);
    const response = await axios({
      url: track.audio_url,
      method: 'GET',
      responseType: 'stream',
      timeout: 60000
    });
    response.data.pipe(writer);

    await new Promise((resolve, reject) => {
      writer.on('finish', () => {
        const stats = fs.statSync(filePath);
        console.log(`[${taskId}] ✅ 下载完成: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
        resolve();
      });
      writer.on('error', reject);
    });

    // 5. 发送到 Discord
    const minutes = Math.floor(track.duration / 60);
    const seconds = String(Math.floor(track.duration % 60)).padStart(2, '0');

    const message = `🎉 **音乐生成完成！**

📻 **歌名**: ${track.title}
🎼 **风格**: ${track.tags.substring(0, 50)}${track.tags.length > 50 ? '...' : ''}
⏱️ **时长**: ${minutes}:${seconds}
📦 **大小**: ${(fs.statSync(filePath).size / 1024 / 1024).toFixed(2)} MB

💡 **提示**: 点击下方播放按钮可直接收听！

---

**生成信息**:
📝 提示词: ${prompt}
🤖 模型: Suno V4_5
🎵 AI 生成时间: 约 2 分钟`;

    console.log(`[${taskId}] 📤 发送到 Discord...`);
    await sendMessage(message, filePath, `${track.title}.mp3`);
    console.log(`[${taskId}] ✅ 发送成功!`);

    // 6. 清理临时文件（1分钟后）
    setTimeout(() => {
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log(`[${taskId}] 🗑️ 已清理临时文件: ${filename}`);
        }
      } catch (err) {
        console.warn(`[${taskId}] ⚠️ 清理失败: ${err.message}`);
      }
    }, 60000);

    return {
      success: true,
      track: track,
      filePath: filePath
    };

  } catch (error) {
    console.error(`[${taskId}] ❌ 生成失败:`, error.message);

    let errorMsg = `❌ 生成失败: ${error.message}`;
    if (error.message.includes('429') || error.message.includes('credits')) {
      errorMsg += '\n\n💡 配额不足，请充值';
    } else if (error.message.includes('timeout')) {
      errorMsg += '\n\n💡 生成超时，请稍后重试';
    }

    await sendMessage(errorMsg);
    return { success: false, error: error.message };
  }
}

module.exports = { generateMusicInSession };
