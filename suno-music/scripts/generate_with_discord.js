/**
 * Suno Music Generation with Discord Integration
 * 集成 Discord 消息推送，发送音乐播放器
 */

require('dotenv').config({ path: '/usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf' });
const { execSync } = require('child_process');
const SunoAPIClient = require('./suno_client');

/**
 * 检测 prompt 中是否包含明确的风格关键词
 */
function hasExplicitStyleKeywords(prompt) {
  const styleKeywords = [
    'rock', 'pop', 'jazz', 'blues', 'classical',
    'electronic', 'techno', 'house', 'ambient',
    'metal', 'punk', 'folk', 'country',
    'hip hop', 'rap', 'r&b', 'soul',
    'reggae', 'latin', 'funk', 'disco'
  ];

  const lowerPrompt = prompt.toLowerCase();
  return styleKeywords.some(keyword => lowerPrompt.includes(keyword));
}

/**
 * 调用 Music Genre Finder 推荐风格
 */
function recommendGenres(userPrompt) {
  try {
    const result = execSync(
      `python3 /usr/lib/node_modules/clawdbot/skills/music-genre/scripts/integration_api.py --action format-suno --input "${userPrompt}" --format json`,
      { encoding: 'utf-8', maxBuffer: 1024 * 1024 }
    );

    return JSON.parse(result);
  } catch (error) {
    console.error('❌ Music Genre Finder 调用失败:', error.message);
    return null;
  }
}

/**
 * 格式化 Discord 音乐消息
 */
function formatDiscordMusicMessage(tracks, genres, originalPrompt) {
  let message = `🎵 **音乐生成完成！**\n\n`;

  if (genres && genres.length > 0) {
    message += `✨ **推荐风格：** ${genres.join(', ')}\n`;
    message += `📝 **你的描述：** "${originalPrompt}"\n\n`;
  }

  message += `🎧 **生成的歌曲：**\n\n`;

  tracks.forEach((track, index) => {
    const minutes = Math.floor(track.duration / 60);
    const seconds = Math.floor(track.duration % 60);
    const duration = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    message += `### ${index + 1}. ${track.title || '未命名'}\n`;
    message += `⏱️ **时长：** ${duration}\n`;
    message += `🎼 **风格：** ${track.tags ? track.tags.split(',').slice(0, 3).join(', ') : 'N/A'}\n`;
    message += `🔗 **试听：** ${track.audio_url}\n`;

    // Discord 音频嵌入
    if (track.audio_url) {
      // 使用 Discord 的音频链接格式
      message += `<${track.audio_url}>\n`;
    }

    message += `\n`;
  });

  message += `---\n`;
  message += `💡 **提示：** 点击链接即可在浏览器中播放，或复制链接到音乐播放器下载。`;

  return message;
}

/**
 * 主函数：生成音乐并发送到 Discord
 */
async function main(options = {}) {
  const {
    prompt,
    customMode = false,
    instrumental = false,
    model = 'V4_5',
    enableGenreMatching = true,
    discordChannel = null, // Discord 频道 ID（可选）
    webhookUrl = null // Webhook URL（可选）
  } = options;

  // 从环境变量读取 API Key
  const apiKey = process.env.SUNO_API_KEY;

  if (!apiKey) {
    throw new Error('SUNO_API_KEY 未设置');
  }

  const client = new SunoAPIClient(apiKey);

  try {
    let finalPrompt = prompt;
    let selectedGenres = [];

    // 智能风格匹配逻辑
    if (enableGenreMatching && !hasExplicitStyleKeywords(prompt)) {
      console.log('🎯 检测到未指定风格，启动智能风格匹配...\n');

      const recommendation = recommendGenres(prompt);

      if (recommendation && recommendation.genres) {
        selectedGenres = recommendation.genres.slice(0, 3);

        console.log('✨ 推荐风格:', selectedGenres.join(', '));
        console.log('📝 推荐理由:', recommendation.reason);
        console.log();

        finalPrompt = `${recommendation.suno_prompt}, ${prompt}`;
        console.log('🎼 生成提示:', finalPrompt);
        console.log();
      } else {
        console.log('⚠️  无法自动匹配风格，使用原始 prompt');
      }
    } else {
      console.log('✅ 检测到风格关键词，使用原始 prompt');
    }

    // 生成音乐
    console.log('\n🎵 开始生成音乐...\n');
    const taskId = await client.generateMusic({
      prompt: finalPrompt,
      customMode,
      instrumental,
      model
    });

    console.log(`✅ 任务已创建 (ID: ${taskId})\n`);

    // 等待完成
    console.log('⏳ 等待生成中...\n');

    const result = await client.waitForCompletion(
      taskId,
      600,
      30000,
      (status, elapsed) => {
        const statusText = SunoAPIClient.formatStatus(status, elapsed);
        process.stdout.write(`\r${statusText}`);
      }
    );

    console.log('\n');

    // 显示结果
    console.log('🎉 生成完成！\n');

    result.data.forEach((track, index) => {
      console.log(`--- 歌曲 ${index + 1} ---`);
      console.log(SunoAPIClient.formatTrackInfo(track));
      console.log();
    });

    // 保存结果
    const fs = require('fs');
    const outputPath = `/usr/lib/node_modules/clawdbot/skills/suno-music/output/latest_generation.json`;
    const outputDir = require('path').dirname(outputPath);

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const saveData = {
      ...result,
      metadata: {
        originalPrompt: prompt,
        finalPrompt: finalPrompt,
        selectedGenres: selectedGenres,
        genreMatchingEnabled: enableGenreMatching,
        generatedAt: new Date().toISOString()
      }
    };

    fs.writeFileSync(outputPath, JSON.stringify(saveData, null, 2));
    console.log(`💾 结果已保存到: ${outputPath}\n`);

    // 准备 Discord 消息
    const discordMessage = formatDiscordMusicMessage(result.data, selectedGenres, prompt);

    // 返回结果（包含 Discord 消息）
    return {
      success: true,
      tracks: result.data,
      genres: selectedGenres,
      prompt: finalPrompt,
      discordMessage: discordMessage
    };

  } catch (error) {
    console.error('\n❌ 错误:', error.message);
    throw error;
  }
}

/**
 * 快速生成函数（供外部调用）
 */
async function quickGenerate(prompt, options = {}) {
  return await main({
    prompt,
    ...options
  });
}

// 如果直接运行此脚本
if (require.main === module) {
  // 从命令行参数读取
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
🎵 Suno Music Generation with Discord Integration

使用方法:
  node generate_with_discord.js "<prompt>" [options]

示例:
  node generate_with_discord.js "一首适合深夜的歌"
  node generate_with_discord.js "运动时听的歌" --instrumental
  node generate_with_discord.js "治愈系的歌" --no-genre-matching

选项:
  --custom           使用自定义模式
  --instrumental     生成纯音乐
  --no-genre-matching  禁用智能风格匹配
  --model <name>     指定模型 (V4_5, V4)
    `);
    process.exit(1);
  }

  const prompt = args[0];
  const options = {
    customMode: args.includes('--custom'),
    instrumental: args.includes('--instrumental'),
    enableGenreMatching: !args.includes('--no-genre-matching')
  };

  // 查找 --model 参数
  const modelIndex = args.indexOf('--model');
  if (modelIndex !== -1 && args[modelIndex + 1]) {
    options.model = args[modelIndex + 1];
  }

  main({ prompt, ...options })
    .then((result) => {
      console.log('\n✅ 完成！');
      console.log('\n📝 Discord 消息预览：\n');
      console.log('---');
      console.log(result.discordMessage);
      console.log('---');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ 失败:', error.message);
      process.exit(1);
    });
}

module.exports = { main, quickGenerate };
