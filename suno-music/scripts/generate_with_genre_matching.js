/**
 * Suno Music Generation with Smart Genre Matching
 * 集成 Music Genre Finder，实现智能风格选择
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
 * 主函数：生成音乐（带智能风格匹配）
 */
async function main(options = {}) {
  const {
    prompt,
    customMode = false,
    instrumental = false,
    model = 'V4_5',
    enableGenreMatching = true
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
        selectedGenres = recommendation.genres.slice(0, 3); // 最多取前 3 个

        console.log('✨ 推荐风格:', selectedGenres.join(', '));
        console.log('📝 推荐理由:', recommendation.reason);
        console.log();

        // 构建增强的 prompt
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
    console.log(`💾 结果已保存到: ${outputPath}`);

    return {
      success: true,
      tracks: result.data,
      genres: selectedGenres,
      prompt: finalPrompt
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
🎵 Suno Music Generation with Smart Genre Matching

使用方法:
  node generate_with_genre_matching.js "<prompt>" [options]

示例:
  node generate_with_genre_matching.js "一首适合深夜的歌"
  node generate_with_genre_matching.js "运动时听的歌" --instrumental
  node generate_with_genre_matching.js "治愈系的歌" --no-genre-matching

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
    .then(() => {
      console.log('\n✅ 完成！');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ 失败:', error.message);
      process.exit(1);
    });
}

module.exports = { main, quickGenerate };
