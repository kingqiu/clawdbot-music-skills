/**
 * Suno Lyrics Generation Script
 * 用于测试和演示歌词生成功能
 */

require('dotenv').config({ path: '/usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf' });
const SunoAPIClient = require('./suno_client');

/**
 * 主函数：生成歌词示例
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
    console.log('📝 Suno Lyrics Generation Test\n');

    // 生成歌词
    console.log('🎤 开始生成歌词...');
    console.log('📝 主题: "A song about summer, beach, and happy memories"');

    const taskId = await client.generateLyrics(
      'A song about summer, beach, and happy memories'
    );

    console.log(`✅ 任务已创建`);
    console.log(`🆔 Task ID: ${taskId}\n`);

    // 等待完成
    console.log('⏳ 等待生成中...\n');

    const result = await client.waitForCompletion(
      taskId,
      120, // 最大等待 2 分钟
      15000, // 每 15 秒检查一次
      (status, elapsed) => {
        // 进度回调
        const statusText = SunoAPIClient.formatStatus(status, elapsed);
        process.stdout.write(`\r${statusText}`);
      }
    );

    console.log('\n'); // 换行

    // 显示结果
    console.log('🎉 歌词生成完成！\n');
    console.log('--- 歌词内容 ---\n');
    console.log(result.data[0].text);
    console.log('\n--- 结束 ---\n');

    // 保存到文件
    const fs = require('fs');
    const outputPath = `/usr/lib/node_modules/clawdbot/skills/suno-music/output/latest_lyrics.json`;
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
