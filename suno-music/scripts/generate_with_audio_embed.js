/**
 * Suno Music Generation with Discord Audio Embed
 * 集成 Discord 消息推送，发送内嵌音频播放器
 */

require('dotenv').config({ path: '/usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf' });
const { execSync } = require('child_process');
const SunoAPIClient = require('./suno_client');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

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
 * 下载音频文件到本地
 */
async function downloadAudio(url, outputPath) {
  try {
    const writer = fs.createWriteStream(outputPath);
    const response = await axios({
      url,
      method: 'GET',
      responseType: 'stream'
    });

    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
    });
  } catch (error) {
    console.error('❌ 下载音频失败:', error.message);
    throw error;
  }
}

/**
 * 格式化 Discord 音乐消息（使用 Embed）
 */
function formatDiscordMusicEmbed(tracks, genres, originalPrompt) {
  const embed = {
    title: "🎵 音乐生成完成！",
    color: 0x00ff00,
    fields: []
  };

  // 添加推荐风格
  if (genres && genres.length > 0) {
    embed.fields.push({
      name: "✨ 推荐风格",
      value: genres.join(', '),
      inline: false
    });
  }

  // 添加用户描述
  embed.fields.push({
    name: "📝 你的描述",
    value: `"${originalPrompt}"`,
    inline: false
  });

  // 添加歌曲列表
  embed.fields.push({
    name: "🎧 生成的歌曲",
    value: tracks.map((track, index) => {
      const minutes = Math.floor(track.duration / 60);
      const seconds = Math.floor(track.duration % 60);
      const duration = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      return `**${index + 1}. ${track.title || '未命名'}**\n⏱️ ${duration}`;
    }).join('\n\n'),
    inline: false
  });

  return embed;
}

/**
 * 主函数：生成音乐并准备 Discord 消息
 */
async function main(options = {}) {
  const {
    prompt,
    customMode = false,
    instrumental = false,
    model = 'V4_5',
    enableGenreMatching = true,
    downloadAudio = true, // 是否下载音频到本地
    audioDir = '/tmp/suno_music' // 音频下载目录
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
    const outputPath = `/usr/lib/node_modules/clawdbot/skills/suno-music/output/latest_generation.json`;
    const outputDir = path.dirname(outputPath);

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

    // 下载音频文件
    const audioFiles = [];

    if (downloadAudio) {
      console.log('📥 下载音频文件...\n');

      // 创建音频目录
      if (!fs.existsSync(audioDir)) {
        fs.mkdirSync(audioDir, { recursive: true });
      }

      for (let i = 0; i < result.data.length; i++) {
        const track = result.data[i];
        const audioUrl = track.audio_url || track.stream_url;

        if (audioUrl) {
          const filename = `${track.id || `track_${i}`}.mp3`;
          const localPath = path.join(audioDir, filename);

          console.log(`下载歌曲 ${i + 1}...`);
          await downloadAudio(audioUrl, localPath);

          audioFiles.push({
            index: i,
            title: track.title || `歌曲 ${i + 1}`,
            path: localPath,
            url: audioUrl,
            duration: track.duration
          });
        }
      }

      console.log('\n✅ 音频下载完成！\n');
    }

    // 准备 Discord Embed
    const embed = formatDiscordMusicEmbed(result.data, selectedGenres, prompt);

    // 返回结果（包含 Embed 和音频文件）
    return {
      success: true,
      tracks: result.data,
      audioFiles: audioFiles,
      genres: selectedGenres,
      prompt: finalPrompt,
      embed: embed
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
🎵 Suno Music Generation with Discord Audio Embed

使用方法:
  node generate_with_audio_embed.js "<prompt>" [options]

示例:
  node generate_with_audio_embed.js "一首适合深夜的歌"
  node generate_with_audio_embed.js "运动时听的歌" --instrumental
  node generate_with_audio_embed.js "治愈系的歌" --no-genre-matching

选项:
  --custom           使用自定义模式
  --instrumental     生成纯音乐
  --no-genre-matching  禁用智能风格匹配
  --no-download      不下载音频文件
  --model <name>     指定模型 (V4_5, V4)
    `);
    process.exit(1);
  }

  const prompt = args[0];
  const options = {
    customMode: args.includes('--custom'),
    instrumental: args.includes('--instrumental'),
    enableGenreMatching: !args.includes('--no-genre-matching'),
    downloadAudio: !args.includes('--no-download')
  };

  // 查找 --model 参数
  const modelIndex = args.indexOf('--model');
  if (modelIndex !== -1 && args[modelIndex + 1]) {
    options.model = args[modelIndex + 1];
  }

  main({ prompt, ...options })
    .then((result) => {
      console.log('\n✅ 完成！');
      console.log('\n📝 Discord Embed 数据：\n');
      console.log(JSON.stringify(result.embed, null, 2));
      console.log('\n📝 音频文件路径：\n');
      result.audioFiles.forEach(file => {
        console.log(`  ${file.index + 1}. ${file.title}: ${file.path}`);
      });
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ 失败:', error.message);
      process.exit(1);
    });
}

module.exports = { main, quickGenerate };
