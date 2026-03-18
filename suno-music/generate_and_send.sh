#!/bin/bash
#
# Suno Music 自动发送脚本
# 音乐生成完成后自动发送到 Discord
#

TEMP_DIR="/usr/lib/node_modules/clawdbot/skills/suno-music/temp"
SENT_LOG="$TEMP_DIR/sent_files.log"
PROMPT_FILE="$TEMP_DIR/current_prompt.txt"

# 确保目录存在
mkdir -p "$TEMP_DIR"
touch "$SENT_LOG"

echo "🎵 Suno Music 自动发送服务"
echo "================================"

# 检查参数
if [ -z "$1" ]; then
  echo "❌ 错误: 缺少提示词参数"
  echo "用法: $0 '提示词'"
  exit 1
fi

PROMPT="$1"
echo "📝 提示词: $PROMPT"

# 保存当前提示词
echo "$PROMPT" > "$PROMPT_FILE"

# 1. 立即发送"正在生成"消息
echo "📤 发送初始消息..."
INITIAL_MSG=$(clawdbot message send --channel discord --message "🎵 **正在生成音乐...**

📝 提示词: $PROMPT
⏳ 预计等待时间: 1-2 分钟

_生成中，请稍候..._" 2>&1 | grep -o 'messageId":"[^"]*' | cut -d'"' -f4)

if [ -n "$INITIAL_MSG" ]; then
  echo "✅ 初始消息已发送: $INITIAL_MSG"
else
  echo "⚠️ 初始消息发送可能失败"
fi

# 2. 调用生成脚本
echo "🎼 开始生成音乐..."
cd /usr/lib/node_modules/clawdbot/skills/suno-music

node -e "
require('dotenv').config({ path: './config/suno.conf' });
const SunoAPIClient = require('./scripts/suno_client');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const client = new SunoAPIClient(process.env.SUNO_API_KEY);

(async () => {
  try {
    // 创建任务
    const taskId = await client.generateMusic({
      prompt: process.argv[1],
      customMode: false,
      instrumental: false,
      model: 'V4_5'
    });
    
    console.log('TASK_ID:' + taskId);
    
    // 等待完成
    const result = await client.waitForCompletion(taskId, 180, 10000);
    const track = result.data[0];
    
    // 下载
    if (!fs.existsSync('$TEMP_DIR')) {
      fs.mkdirSync('$TEMP_DIR', { recursive: true });
    }
    
    const filename = 'suno_' + Date.now() + '_' + track.id.substring(0, 8) + '.mp3';
    const filePath = path.join('$TEMP_DIR', filename);
    
    const writer = fs.createWriteStream(filePath);
    const response = await axios({
      url: track.audio_url,
      method: 'GET',
      responseType: 'stream',
      timeout: 60000
    });
    response.data.pipe(writer);
    
    await new Promise((resolve, reject) => {
      writer.on('finish', () => {
        const stats = fs.statSync(filePath);
        console.log('FILE:' + filename);
        console.log('SIZE:' + stats.size);
        console.log('TITLE:' + track.title);
        console.log('TAGS:' + track.tags);
        console.log('DURATION:' + track.duration);
        resolve();
      });
      writer.on('error', reject);
    });
    
  } catch (error) {
    console.error('ERROR:' + error.message);
    process.exit(1);
  }
})();
" "$PROMPT" 2>&1 | tee /tmp/suno_generate_$$.log

# 3. 解析结果
FILE=$(grep "^FILE:" /tmp/suno_generate_$$.log | cut -d':' -f2-)
SIZE=$(grep "^SIZE:" /tmp/suno_generate_$$.log | cut -d':' -f2-)
TITLE=$(grep "^TITLE:" /tmp/suno_generate_$$.log | cut -d':' -f2-)
TAGS=$(grep "^TAGS:" /tmp/suno_generate_$$.log | cut -d':' -f2-)
DURATION=$(grep "^DURATION:" /tmp/suno_generate_$$.log | cut -d':' -f2-)

# 清理临时日志
rm -f /tmp/suno_generate_$$.log

if [ -z "$FILE" ] || [ ! -f "$TEMP_DIR/$FILE" ]; then
  echo "❌ 生成失败"
  clawdbot message send --channel discord --message "❌ **音乐生成失败**

请稍后重试或检查提示词是否合适。"
  exit 1
fi

echo "✅ 生成成功: $FILE"
echo "   标题: $TITLE"
echo "   大小: $SIZE 字节"

# 4. 发送完成消息
FILE_PATH="$TEMP_DIR/$FILE"
SIZE_MB=$(echo "scale=2; $SIZE / 1024 / 1024" | bc)
MINUTES=$(echo "$DURATION / 60" | bc)
SECONDS=$(echo "$DURATION % 60" | bc)

# 构建 Discord 消息
MESSAGE="🎉 **音乐生成完成！**

📻 **歌名**: $TITLE
🎼 **风格**: ${TAGS:0:50}...
⏱️ **时长**: ${MINUTES}:${SECONDS}
📦 **大小**: ${SIZE_MB} MB

💡 **提示**: 点击下方播放按钮可直接收听！

---
**生成信息**:
📝 提示词: $PROMPT
🤖 模型: Suno V4_5
🎵 AI 生成时间: 约 2 分钟"

echo "📤 发送到 Discord..."

# 发送消息和文件
RESULT=$(clawdbot message send \
  --channel discord \
  --message "$MESSAGE" \
  --media "$FILE_PATH" 2>&1)

echo "$RESULT" | grep -q '"ok":true'
if [ $? -eq 0 ]; then
  echo "✅ 发送成功!"

  # 记录已发送
  echo "$(date '+%Y-%m-%d %H:%M:%S') - $FILE" >> "$SENT_LOG"

  # 1分钟后清理
  (
    sleep 60
    rm -f "$FILE_PATH"
    echo "🗑️ 已清理: $FILE"
  ) &

else
  echo "❌ 发送失败"
  echo "$RESULT"
fi

echo ""
echo "================================"
echo "✅ 流程完成"
