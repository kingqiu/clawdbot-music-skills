/**
 * 测试 Clawdbot 集成
 * 模拟 Discord 消息处理
 */

const { handleMusicGeneration, shouldTrigger, extractPrompt } = require('./clawdbot-integration');

// 模拟 Discord 消息
class MockMessage {
  constructor(content) {
    this.content = content;
    this.channel = {
      send: async (content, options) => {
        console.log('\n📨 发送到 Discord:');
        if (typeof content === 'object') {
          console.log('   内容:', content.content || content.embeds || content.files);
        } else {
          console.log('   内容:', content.substring(0, 200));
        }
        return { edit: async (text) => console.log('   ✏️ 更新:', text.substring(0, 100)) };
      }
    };
  }
}

// 测试用例
const testCases = [
  {
    name: '标准触发词',
    input: '生成一首歌，阳光下的乡村英文歌曲，男声，欢快的节奏',
    expected: true
  },
  {
    name: '中文歌曲',
    input: '生成一首周杰伦风格的R&B，关于雨天',
    expected: true
  },
  {
    name: '简短触发',
    input: '生成一首歌',
    expected: true
  },
  {
    name: '不触发',
    input: '今天天气不错',
    expected: false
  },
  {
    name: '包含关键词',
    input: '帮我写一首关于夏天的歌曲',
    expected: true
  }
];

async function runTests() {
  console.log('🧪 测试 Clawdbot 集成\n');
  console.log('='.repeat(70));

  // 测试 1: 触发词检测
  console.log('\n📋 测试 1: 触发词检测\n');

  testCases.forEach(test => {
    const result = shouldTrigger(test.input);
    const passed = result === test.expected;
    const status = passed ? '✅' : '❌';

    console.log(`${status} ${test.name}`);
    console.log(`   输入: "${test.input}"`);
    console.log(`   触发: ${result} (期望: ${test.expected})\n`);
  });

  // 测试 2: 提示词提取
  console.log('📋 测试 2: 提示词提取\n');

  const extractTests = [
    {
      input: '生成一首歌，阳光下的乡村英文歌曲，男声，欢快的节奏',
      expected: '阳光下的乡村英文歌曲，男声，欢快的节奏'
    },
    {
      input: '生成一首周杰伦风格的R&B，关于雨天',
      expected: '周杰伦风格的R&B，关于雨天'
    },
    {
      input: '帮我写一首关于夏天的歌曲，轻快风格',
      expected: '关于夏天的歌曲，轻快风格'
    }
  ];

  extractTests.forEach(test => {
    const result = extractPrompt(test.input);
    const passed = result === test.expected;
    const status = passed ? '✅' : '❌';

    console.log(`${status} 提取测试`);
    console.log(`   输入: "${test.input}"`);
    console.log(`   提取: "${result}"`);
    console.log(`   期望: "${test.expected}"`);
    console.log(`   匹配: ${passed ? '是' : '否'}\n`);
  });

  // 测试 3: 完整流程（模拟）
  console.log('📋 测试 3: 完整流程模拟\n');
  console.log('⚠️  注意: 不会实际调用 API，只测试流程逻辑\n');

  const mockMessage = new MockMessage('生成一首歌，测试用');

  try {
    const result = await handleMusicGeneration(
      mockMessage,
      async (content, options) => {
        console.log('📨 模拟回复:', typeof content === 'string' ? content.substring(0, 100) : 'Object');
        return {
          edit: async (text) => console.log('   ✏️ 更新:', text.substring(0, 100))
        };
      }
    );

    console.log(`\n✅ 流程测试完成`);
    console.log(`   处理状态: ${result.handled ? '已处理' : '未处理'}`);
    console.log(`   成功状态: ${result.success ? '成功' : '失败或跳过'}`);

  } catch (error) {
    console.log(`\n❌ 流程测试失败: ${error.message}`);
  }

  // 总结
  console.log('\n' + '='.repeat(70));
  console.log('\n✅ 集成测试完成!\n');
  console.log('📝 使用说明:');
  console.log('   1. 在 Discord 中说: "生成一首歌，阳光下的乡村英文歌曲，男声，欢快的节奏"');
  console.log('   2. Bot 会自动识别并生成音乐');
  console.log('   3. 生成完成后会发送可直接播放的音频文件\n');
  console.log('📚 相关文档:');
  console.log('   • CLAWDBOT_INTEGRATION.md - 集成指南');
  console.log('   • DISCORD_GUIDE.md - Discord 使用指南');
  console.log('   • clawdbot-integration.js - 集成代码\n');
}

runTests().catch(console.error);
