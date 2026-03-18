/**
 * Suno Music Skill - 完整验证脚本
 * 用于验证 API 连接、任务创建、轮询查询、结果解析等全流程
 */

require('dotenv').config({ path: '/usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf' });
const SunoAPIClient = require('./scripts/suno_client');

async function verifySkill() {
  console.log('🎵 Suno Music Skill 验证\n');
  console.log('='.repeat(70));

  const apiKey = process.env.SUNO_API_KEY;

  if (!apiKey) {
    console.log('❌ SUNO_API_KEY 未配置');
    console.log('请编辑 config/suno.conf 文件');
    return false;
  }

  console.log(`✅ API Key: ${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}`);
  console.log('');

  const client = new SunoAPIClient(apiKey);

  try {
    // 步骤 1: 创建生成任务
    console.log('📝 步骤 1: 创建音乐生成任务...');
    console.log('   提示词: 一首轻松愉快的中文流行歌曲，女声，清新风格\n');

    const taskId = await client.generateMusic({
      prompt: '一首轻松愉快的中文流行歌曲，女声，清新风格',
      customMode: true,
      style: 'Chinese Pop, Female Vocals, Fresh, Upbeat, Piano',
      title: '阳光心情',
      instrumental: false,
      model: 'V4_5'
    });

    console.log(`✅ 任务创建成功! ID: ${taskId}`);
    console.log('⏳ 预计等待时间: 1-2 分钟\n');

    // 步骤 2: 轮询查询
    console.log('🔄 步骤 2: 轮询查询任务状态...\n');

    const result = await client.waitForCompletion(
      taskId,
      180,    // 最多 3 分钟
      10000,  // 每 10 秒查询
      (status, elapsed) => {
        const statusText = SunoAPIClient.formatStatus(status, elapsed);
        process.stdout.write(`\r   ${statusText}`);
      }
    );

    console.log('\n');

    // 步骤 3: 显示结果
    if (result && result.data && result.data.length > 0) {
      console.log('🎉 生成成功!\n');
      console.log('='.repeat(70));

      result.data.forEach((track, index) => {
        console.log(`\n📀 歌曲 ${index + 1}:`);
        console.log(SunoAPIClient.formatTrackInfo(track));
      });

      console.log('\n' + '='.repeat(70));
      console.log('\n✅ 验证通过！Suno Music Skill 已就绪。\n');
      console.log('📄 提示:');
      console.log('   • 音乐文件保存 15 天，请及时下载');
      console.log('   • 每次生成 2 首歌曲供选择');
      console.log('   • 可以通过 SunoAPI 官网查看配额\n');

      return true;
    } else {
      console.log('⚠️ 任务完成但没有返回数据');
      return false;
    }

  } catch (error) {
    console.error(`\n❌ 验证失败: ${error.message}`);

    if (error.message.includes('429') || error.message.includes('credits')) {
      console.log('\n💡 配额不足，请访问 https://sunoapi.org 充值');
    } else if (error.message.includes('timeout')) {
      console.log('\n💡 生成超时，但任务可能仍在进行中');
      console.log('   可以稍后通过任务 ID 查询状态');
    }

    return false;
  }
}

verifySkill()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('未预期的错误:', error);
    process.exit(1);
  });
