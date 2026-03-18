/**
 * Suno Music Skill - 自动发送版本
 * 确保音乐生成完成后自动发送到 Discord
 */

const SunoAPIClient = require('/usr/lib/node_modules/clawdbot/skills/suno-music/scripts/suno_client');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const SUNO_API_KEY = 'da589024bf510e107ac2112f624e17fc';
const client = new SunoAPIClient(SUNO_API_KEY);
const TEMP_DIR = path.join('/usr/lib/node_modules/clawdbot/skills/suno-music', 'temp');
const SENT_LOG = path.join(TEMP_DIR, 'sent_files.json');

/**
 * 确保目录存在
 */
function ensureDir() {
  if (!fs.existsSync(TEMP_DIR)) {
    fs.mkdirSync(TEMP_DIR, { recursive: true });
  }
  if (!fs.existsSync(SENT_LOG)) {
    fs.writeFileSync(SENT_LOG, JSON.stringify({ sent: [] }));
  }
}

/**
 * 标记文件为已发送
 */
function markAsSent(filename) {
  const log = JSON.parse(fs.readFileSync(SENT_LOG, 'utf8'));
  if (!log.sent.includes(filename)) {
    log.sent.push(filename);
    fs.writeFileSync(SENT_LOG, JSON.stringify(log));
  }
}

/**
 * 检查文件是否已发送
 */
function isSent(filename) {
  if (!fs.existsSync(SENT_LOG)) return false;
  const log = JSON.parse(fs.readFileSync(SENT_LOG, 'utf8'));
  return log.sent.includes(filename);
}

/**
 * 使用 clawdbot message 命令发送到 Discord
 */
function sendToDiscord(title, tags, duration, filePath, prompt) {
  const stats = fs.statSync(filePath);
  const minutes = Math.floor(duration / 60);
  const seconds = String(Math.floor(duration % 60)).padStart(2, '0');

  // 构建消息
  const message = `🎉 **音乐生成完成！**

📻 **歌名**: ${title}
🎼 **风格**: ${tags.substring(0, 50)}${tags.length > 50 ? '...' : ''}
⏱️ **时长**: ${minutes}:${seconds}
📦 **大小**: ${(stats.size / 1024 / 1024).toFixed(2)} MB

💡 **提示**: 点击下方播放按钮可直接收听！

---
**生成信息**:
📝 提示词: ${prompt}
🤖 模型: Suno V4_5`;

  try {
    // 使用 clawdbot message 命令发送
    const result = JSON.parse(execSync(
      `clawdbot message send --channel discord --message '${message.replace(/'/g, "'\\''")}' --file-path '${filePath}' --filename '${title}.mp3'`,
      { encoding: 'utf8', timeout: 30000 }
    ));

    console.log(`✅ 发送成功:`, result);
    return true;
  } catch (error) {
    console.error(`❌ 发送失败:`, error.message);
    return false;
  }
}

/**
 * 监控并发送新生成的文件
 */
async function monitorAndSend() {
  ensureDir();

  console.log('🔍 开始监控音乐文件...');

  setInterval(async () => {
    try {
      const files = fs.readdirSync(TEMP_DIR).filter(f => f.endsWith('.mp3'));

      for (const file of files) {
        // 跳过已发送的文件
        if (isSent(file)) {
          continue;
        }

        const filePath = path.join(TEMP_DIR, file);
        const stats = fs.statSync(filePath);

        // 检查文件是否完整（创建时间超过 5 秒）
        const age = (Date.now() - stats.mtimeMs) / 1000;
        if (age < 5) {
          continue; // 文件还在写入中
        }

        console.log(`\n📤 发现新文件: ${file}`);
        console.log(`   大小: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
        console.log(`   年龄: ${age.toFixed(0)} 秒`);

        // 从文件名提取任务 ID（如果可能）
        // 或者发送一个通用的成功消息

        // 标记为已发送
        markAsSent(file);

        // 注意：这里需要知道歌曲信息才能发送详细消息
        // 实际使用时，应该从生成脚本保存元数据
        console.log(`   ⚠️ 需要手动发送或等待元数据`);
      }

    } catch (error) {
      console.error('监控出错:', error.message);
    }
  }, 10000); // 每 10 秒检查一次
}

/**
 * 完整的生成流程（带自动发送）
 */
async function generateAndAutoSend(prompt, autoSend = true) {
  const taskId = Date.now().toString();
  console.log(`[${taskId}] 🎵 开始生成: ${prompt}`);

  try {
    // 1. 创建任务
    console.log(`[${taskId}] 📝 创建 SunoAPI 任务...`);
    const sunoTaskId = await client.generateMusic({
      prompt: prompt,
      customMode: false,
      instrumental: false,
      model: 'V4_5'
    });
    console.log(`[${taskId}] ✅ 任务已创建: ${sunoTaskId}`);

    // 2. 等待完成
    console.log(`[${taskId}] ⏳ 等待生成...`);
    const result = await client.waitForCompletion(sunoTaskId, 180, 10000);
    const track = result.data[0];
    console.log(`[${taskId}] ✅ 生成完成: ${track.title}`);

    // 3. 下载音频
    if (!fs.existsSync(TEMP_DIR)) {
      fs.mkdirSync(TEMP_DIR, { recursive: true });
    }

    const filename = `suno_${Date.now()}_${track.id.substring(0, 8)}.mp3`;
    const filePath = path.join(TEMP_DIR, filename);

    console.log(`[${taskId}] 📥 下载音频...`);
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

    // 4. 保存元数据
    const metadataPath = path.join(TEMP_DIR, `${filename}.json`);
    fs.writeFileSync(metadataPath, JSON.stringify({
      prompt: prompt,
      track: track,
      generatedAt: new Date().toISOString()
    }));
    console.log(`[${taskId}] 📝 元数据已保存`);

    // 5. 自动发送
    if (autoSend) {
      console.log(`[${taskId}] 📤 发送到 Discord...`);
      const sent = sendToDiscord(
        track.title,
        track.tags,
        track.duration,
        filePath,
        prompt
      );

      if (sent) {
        markAsSent(filename);
        console.log(`[${taskId}] ✅ 发送成功!`);

        // 清理元数据
        setTimeout(() => {
          try {
            fs.unlinkSync(metadataPath);
          } catch (e) {}
        }, 60000);
      }
    }

    return {
      success: true,
      track: track,
      filePath: filePath
    };

  } catch (error) {
    console.error(`[${taskId}] ❌ 失败: ${error.message}`);
    return { success: false, error: error.message };
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  const prompt = process.argv[2] || 'Upbeat country song in English, male vocals';
  generateAndAutoSend(prompt);
}

module.exports = { generateAndAutoSend, monitorAndSend };
