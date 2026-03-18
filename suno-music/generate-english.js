/**
 * 重新生成 - 纯英文提示词
 */

require('dotenv').config({ path: '/usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf' });
const SunoAPIClient = require('/usr/lib/node_modules/clawdbot/skills/suno-music/scripts/suno_client');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const client = new SunoAPIClient(process.env.SUNO_API_KEY);
const TEMP_DIR = path.join('/usr/lib/node_modules/clawdbot/skills/suno-music', 'temp');

async function generateEnglishSong() {
  console.log('🎵 重新生成 - 纯英文提示词\n');
  console.log('='.repeat(70));

  // 纯英文提示词，明确指定语言
  const prompt = 'Upbeat country song in English, male vocals, sunny day theme, happy and cheerful, acoustic guitar, banjo, feel-good rhythm';

  try {
    // 1. 创建任务
    console.log('📝 步骤 1: 创建音乐生成任务...');
    console.log(`   提示词: ${prompt}\n`);

    const taskId = await client.generateMusic({
      prompt: prompt,
      customMode: false,
      instrumental: false,
      model: 'V4_5'
    });

    console.log(`✅ 任务已创建! ID: ${taskId}`);
    console.log(`⏳ 预计等待时间: 1-2 分钟\n`);

    // 2. 轮询查询
    console.log('🔄 步骤 2: 等待音乐生成...\n');

    const result = await client.waitForCompletion(
      taskId,
      180,
      10000,
      (status, elapsed) => {
        const statusText = SunoAPIClient.formatStatus(status, elapsed);
        process.stdout.write(`\r   ${statusText}`);
      }
    );

    console.log('\n');

    // 3. 显示结果
    if (result && result.data && result.data.length > 0) {
      const track = result.data[0];
      console.log('🎉 生成成功!\n');
      console.log('='.repeat(70));
      console.log(SunoAPIClient.formatTrackInfo(track));
      console.log('='.repeat(70));

      // 4. 下载音频
      if (!fs.existsSync(TEMP_DIR)) {
        fs.mkdirSync(TEMP_DIR, { recursive: true });
      }

      const filename = `suno_${Date.now()}_${track.id.substring(0, 8)}.mp3`;
      const filePath = path.join(TEMP_DIR, filename);

      console.log(`\n📥 步骤 3: 下载音频文件...`);
      console.log(`   URL: ${track.audio_url}`);
      console.log(`   保存到: ${filePath}\n`);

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
          console.log(`✅ 下载完成!`);
          console.log(`   文件大小: ${(stats.size / 1024 / 1024).toFixed(2)} MB\n`);
          resolve();
        });
        writer.on('error', reject);
      });

      // 5. 返回结果信息
      console.log('📊 最终结果:\n');
      console.log('🎵 歌曲信息:');
      console.log(`   标题: ${track.title}`);
      console.log(`   风格: ${track.tags}`);
      console.log(`   时长: ${Math.floor(track.duration / 60)}:${String(Math.floor(track.duration % 60)).padStart(2, '0')}`);
      console.log(`   文件: ${filePath}`);
      console.log(`   大小: ${(fs.statSync(filePath).size / 1024 / 1024).toFixed(2)} MB`);
      console.log(`\n✅ 音乐生成完成! 准备发送到 Discord!\n`);

      return {
        success: true,
        track: track,
        filePath: filePath,
        taskId: taskId
      };

    } else {
      console.log('⚠️ 任务完成但没有返回数据');
      return { success: false };
    }

  } catch (error) {
    console.error(`\n❌ 生成失败: ${error.message}`);
    return { success: false, error: error.message };
  }
}

generateEnglishSong()
  .then(result => {
    if (result.success) {
      console.log('='.repeat(70));
      console.log('\n🎉 所有步骤完成!\n');
    }
    process.exit(result.success ? 0 : 1);
  })
  .catch(error => {
    console.error('未预期的错误:', error);
    process.exit(1);
  });
