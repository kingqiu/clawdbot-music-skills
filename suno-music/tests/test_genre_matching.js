/**
 * 智能风格匹配功能测试（不生成音乐）
 */

const { execSync } = require('child_process');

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
 * 测试函数
 */
function testGenreMatching(testCases) {
  console.log('🎯 智能风格匹配测试（不生成音乐）\n');
  console.log('========================================\n');

  testCases.forEach((testCase, index) => {
    console.log(`📝 测试 ${index + 1}: "${testCase}"`);
    console.log('');

    const recommendation = recommendGenres(testCase);

    if (recommendation && recommendation.genres) {
      console.log('✅ 推荐成功！');
      console.log('🎵 推荐风格:', recommendation.genres.join(', '));
      console.log('📝 推荐理由:', recommendation.reason);
      console.log('🎼 Suno Prompt:', recommendation.suno_prompt);
    } else {
      console.log('❌ 推荐失败');
    }

    console.log('');
    console.log('---');
    console.log('');
  });

  console.log('\n✅ 测试完成！');
}

// 测试用例
const testCases = [
  '一首适合深夜的歌',
  '运动时听的歌，有活力',
  '写代码时听的背景音乐',
  '治愈系的歌，温暖',
  'emo 的时候听的歌',
  '有点暗黑压抑的音乐'
];

// 运行测试
testGenreMatching(testCases);
