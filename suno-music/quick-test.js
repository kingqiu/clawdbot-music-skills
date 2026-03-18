/**
 * 快速测试脚本 - 验证 API Key 和配额
 */

require('dotenv').config({ path: '/usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf' });
const SunoAPIClient = require('./scripts/suno_client');

async function quickTest() {
  console.log('🔑 SunoAPI 快速测试\n');

  // 1. 读取 API Key
  const apiKey = process.env.SUNO_API_KEY;

  if (!apiKey) {
    console.log('❌ 错误: SUNO_API_KEY 未设置');
    process.exit(1);
  }

  console.log(`✅ API Key 已加载: ${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}`);

  // 2. 创建客户端
  const client = new SunoAPIClient(apiKey);

  try {
    // 3. 测试配额查询
    console.log('\n📊 查询剩余配额...');
    const credits = await client.getRemainingCredits();
    console.log(`✅ 剩余配额: ${credits} credits`);

    if (credits > 0) {
      console.log(`\n🎉 API Key 验证成功！可以生成 ${credits} 首歌曲\n`);
      return true;
    } else {
      console.log('\n⚠️ 配额为 0，请充值后使用\n');
      return false;
    }

  } catch (error) {
    console.error('\n❌ API 测试失败:', error.message);
    
    if (error.message.includes('401') || error.message.includes('403')) {
      console.log('\n💡 可能的原因：');
      console.log('   • API Key 无效或已过期');
      console.log('   • 请检查 https://sunoapi.org/api-key 获取最新 Key\n');
    } else if (error.message.includes('ECONNREFUSED') || error.message.includes('ENOTFOUND')) {
      console.log('\n💡 可能的原因：');
      console.log('   • 网络连接问题');
      console.log('   • API 服务暂时不可用\n');
    }
    
    return false;
  }
}

quickTest()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('未预期的错误:', error);
    process.exit(1);
  });
