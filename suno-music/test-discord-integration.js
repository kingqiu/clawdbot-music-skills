/**
 * 测试 Discord 集成（优化版）
 * 演示下载音频并发送到 Discord
 */

require('dotenv').config({ path: '/usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf' });
const SunoAPIClient = require('./scripts/suno_client');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const TEMP_DIR = path.join(__dirname, 'temp');

async function testDiscordIntegration() {
  console.log('🎵 测试 Discord 集成（优化版）\n');
  console.log('='.repeat(70));

  const client = new SunoAPIClient(process.env.SUNO_API_KEY);

  // 确保临时目录存在
  if (!fs.existsSync(TEMP_DIR)) {
    fs.mkdirSync(TEMP_DIR, { recursive: true });
  }

  try {
    // 使用刚才生成的歌曲
    const taskId = '9d6fa5faf1d9396bf70cac5cf06eb660';

    console.log(`📝 查询任务: ${taskId}\n`);

    // 查询任务状态
    const status = await client.getTaskStatus(taskId);

    if (status.status !== 'SUCCESS' || !status.response || !status.response.sunoData) {
      console.log('❌ 任务未完成或没有数据');
      return;
    }

    // 转换数据格式
    const tracks = status.response.sunoData.map(track => ({
      id: track.id,
      audio_url: track.audioUrl,
      image_url: track.imageUrl,
      title: track.title,
      tags: track.tags,
      duration: track.duration
    }));

    console.log(`✅ 找到 ${tracks.length} 首歌曲\n`);

    // 下载第一首歌
    const track = tracks[0];
    const filename = `suno_${track.id.substring(0, 8)}.mp3`;
    const filePath = path.join(TEMP_DIR, filename);

    console.log(`📥 下载音频文件...`);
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
      writer.on('finish', resolve);
      writer.on('error', reject);
    });

    const stats = fs.statSync(filePath);
    console.log(`✅ 下载完成!`);
    console.log(`   文件大小: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   文件路径: ${filePath}\n`);

    // 显示 Embed 信息
    console.log('📨 Discord 消息预览:\n');
    console.log('='.repeat(70));
    console.log(`🎉 **音乐生成完成！**\n`);
    console.log(`**${track.title}**`);
    console.log(`_${track.tags}_\n`);
    console.log(`⏱️ 时长: ${Math.floor(track.duration / 60)}:${String(Math.floor(track.duration % 60)).padStart(2, '0')}`);
    console.log(`🎼 风格: ${track.tags.substring(0, 50)}...`);
    console.log(`📎 附件: ${track.title}.mp3 (${(stats.size / 1024 / 1024).toFixed(2)} MB)`);
    console.log('='.repeat(70));

    console.log('\n✅ 测试完成!');
    console.log('\n💡 在 Discord 中使用时，会发送:');
    console.log('   • 美观的 Embed 消息（包含歌曲信息）');
    console.log('   • 音频文件附件（可直接播放）');
    console.log('   • 缩略图（如果有）');

    // 清理
    console.log(`\n🗑️ 清理临时文件...`);
    fs.unlinkSync(filePath);
    console.log('✅ 清理完成');

  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
  }
}

testDiscordIntegration();
