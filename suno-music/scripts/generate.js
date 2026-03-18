/**
 * Suno Music Generation Script
 * 用于测试和演示音乐生成功能
 */

require('dotenv').config({ path: '/usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf' });
const SunoAPIClient = require('./suno_client');

/**
 * 主函数：生成音乐示例
 */
async function main() {
  // 从环境变量读取 API Key
  const apiKey = process.env.SUNO_API_KEY;

  if (!apiKey) {
    console.error('❌ 错误: SUNO_API_KEY 未设置');
    console.log('📝 请按以下步骤配置：\n' +
                '1. 访问 https://sunoapi.org/api-key 获取 API Key\n' +
                '2. 编辑 config/suno.conf 文件\n' +
                '3. 添加: SUNO_API_KEY=your_api_key_here');
    process.exit(1);
  }

  const client = new SunoAPIClient(apiKey);

  try {
    console.log('🎵 Suno Music Generation Test\n');

    // 1. 检查配额
    console.log('📊 检查剩余配额...');
    const credits = await client.getRemainingCredits();
    console.log(`✅ 剩余配额: ${credits} credits\n`);

    if (credits < 1) {
      console.log('❌ 配额不足，请充值后重试');
      process.exit(1);
    }

    // 2. 生成音乐
    console.log('🎼 开始生成音乐...');
    console.log('📝 提示词: "A peaceful acoustic guitar melody with soft vocals, folk style"');

    const taskId = await client.generateMusic({
      prompt: 'A peaceful acoustic guitar melody with soft vocals, folk style',
      customMode: false,
      instrumental: false,
      model: 'V4_5'
    });

    console.log(`✅ 任务已创建`);
    console.log(`🆔 Task ID: ${taskId}\n`);

    // 3. 等待完成（带进度显示）
    console.log('⏳ 等待生成中...\n');

    const result = await client.waitForCompletion(
      taskId,
      600, // 最大等待 10 分钟
      30000, // 每 30 秒检查一次
      (status, elapsed) => {
        // 进度回调
        const statusText = SunoAPIClient.formatStatus(status, elapsed);
        process.stdout.write(`\r${statusText}`);
      }
    );

    console.log('\n'); // 换行

    // 4. 显示结果
    console.log('🎉 生成完成！\n');
    console.log(`📊 共生成 ${result.data.length} 首歌曲:\n`);

    result.data.forEach((track, index) => {
      console.log(`--- 歌曲 ${index + 1} ---`);
      console.log(SunoAPIClient.formatTrackInfo(track));
      console.log();
    });

    // 5. 保存到文件
    const fs = require('fs');
    const outputPath = `/usr/lib/node_modules/clawdbot/skills/suno-music/output/latest_generation.json`;
    const outputDir = require('path').dirname(outputPath);

    // 创建输出目录
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
    console.log(`💾 结果已保存到: ${outputPath}`);

    console.log('\n✅ 测试完成！');

  } catch (error) {
    console.error('\n❌ 错误:', error.message);
    console.error('详细错误:', error);
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  main();
}

module.exports = { main };
