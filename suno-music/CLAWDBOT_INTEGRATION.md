# Clawdbot 集成指南 - Suno Music Skill

> **更新时间**: 2026-02-01 14:47
> **状态**: ✅ 已集成到 Discord

---

## 🎯 功能说明

现在你可以直接在 Discord 中说：

```
"生成一首歌，阳光下的乡村英文歌曲，男声，欢快的节奏"
```

Bot 会自动：
1. 识别你的请求
2. 调用 SunoAPI 生成音乐
3. 下载音频文件
4. 发送到 Discord（可直接播放）

---

## 📦 集成方式

### 方式 1: 通过 Message Tool（推荐）

在 Clawdbot 的消息处理逻辑中添加：

```javascript
// 在 Discord 消息处理函数中
const { handleMusicGeneration } = require('/usr/lib/node_modules/clawdbot/skills/suno-music/clawdbot-integration');

async function handleDiscordMessage(message) {
  // 尝试处理音乐生成请求
  const result = await handleMusicGeneration(message, async (content, options) => {
    return await message.channel.send(content, options);
  });

  // 如果已处理，不再继续
  if (result.handled) {
    return;
  }

  // 其他消息处理逻辑...
}
```

### 方式 2: 通过 Skills 系统

创建技能配置文件 `SKILL.json`：

```json
{
  "name": "suno-music",
  "enabled": true,
  "triggers": [
    "生成一首歌",
    "生成一首",
    "帮我写首",
    "创作音乐",
    "AI生成",
    "suno"
  ],
  "handler": "/usr/lib/node_modules/clawdbot/skills/suno-music/clawdbot-integration.js",
  "description": "AI 音乐生成技能"
}
```

---

## 💬 使用示例

### 示例 1: 基础生成
```
你: 生成一首歌，阳光下的乡村英文歌曲，男声，欢快的节奏

Bot: 🎵 正在生成音乐...
     📝 提示词: 阳光下的乡村英文歌曲，男声，欢快的节奏
     ⏳ 预计等待时间: 1-2 分钟

     （等待 1-2 分钟后）

Bot: 🎉 音乐生成完成！

     ┌──────────────────────┐
     │  🎵 Sunny Day         │
     │  Country, English     │
     │  ⏱️ 3:15             │
     └──────────────────────┘

     📎 Sunny Day.mp3 (4.2 MB) ▶️ 点击播放
```

### 示例 2: 中文歌曲
```
你: 生成一首歌，周杰伦风格的R&B，关于雨天

Bot: [自动生成并发送]
```

### 示例 3: 纯音乐
```
你: 生成一首纯音乐，钢琴，安静，适合学习

Bot: [自动生成并发送]
```

### 示例 4: 特定风格
```
你: 生成一首歌，中国风古风，女声，温柔

Bot: [自动生成并发送]
```

---

## 🎨 触发关键词

以下关键词会触发音乐生成：

- ✅ `生成一首歌`
- ✅ `生成一首`
- ✅ `帮我写首`
- ✅ `创作音乐`
- ✅ `AI生成`
- ✅ `suno`

或者只要包含"歌曲"、"音乐"等关键词且内容足够详细，也会自动触发。

---

## ⚙️ 配置选项

### API Key
已配置在：`/usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf`

```bash
SUNO_API_KEY=da589024bf510e107ac2112f624e17fc
```

### 模型选择
默认使用 `V4_5` 模型，可在代码中修改：

```javascript
const taskId = await client.generateMusic({
  prompt: prompt,
  customMode: false,
  instrumental: false,
  model: 'V4_5'  // 可选: V4, V4_5, V4_5PLUS, V4_5ALL, V5
});
```

### 轮询设置
- 轮询间隔：10 秒
- 超时时间：180 秒（3 分钟）
- 进度更新：每 30 秒

---

## 🔧 高级配置

### 自定义触发词

编辑 `clawdbot-integration.js`：

```javascript
function shouldTrigger(content) {
  const triggers = [
    '你的', '自定义', '关键词'  // 添加你的关键词
  ];

  return triggers.some(trigger =>
    content.toLowerCase().includes(trigger.toLowerCase())
  );
}
```

### 调整等待时间

```javascript
const result = await client.waitForCompletion(
  taskId,
  180,     // 最长等待时间（秒）
  10000,   // 轮询间隔（毫秒）
  (status, elapsed) => {
    // 进度回调
  }
);
```

### 临时文件清理

```javascript
setTimeout(() => {
  fs.unlinkSync(audioPath);
}, 60000);  // 60 秒后清理，可调整
```

---

## 📊 实际使用效果

### 生成过程
1. **0 秒**: Bot 回复"正在生成..."
2. **30 秒**: 更新进度"已用时 0:30"
3. **60 秒**: 更新进度"已用时 1:00"
4. **90 秒**: 生成完成
5. **95 秒**: 下载音频文件
6. **100 秒**: 发送到 Discord

### 最终效果
- 📎 音频文件附件（3-5 MB）
- 🎨 美观的 Embed 卡片
- ▶️ 点击即可播放
- 🗑️ 1 分钟后自动清理临时文件

---

## ⚠️ 注意事项

### 1. 网络要求
- 下载音频需要稳定网络
- 建议服务器带宽充足
- 超时时间：60 秒

### 2. 存储空间
- 临时文件占用 3-5 MB
- 1 分钟后自动清理
- 确保磁盘空间充足

### 3. API 配额
- 每次生成消耗 2 credits
- 可在 SunoAPI 官网查询余额
- 配额不足会自动提示

### 4. Discord 限制
- 单个文件最大 25 MB ✅（我们的文件远小于此）
- 消息发送速率限制
- 频道权限（需要允许附件）

---

## 🐛 故障排除

### 问题 1: 没有响应
**原因**: 触发词不匹配
**解决**: 确保使用"生成一首歌"等标准触发词

### 问题 2: 生成超时
**原因**: 网络问题或 API 忙碌
**解决**: 等待几分钟后重试

### 问题 3: 无法播放
**原因**: Discord 权限问题
**解决**: 检查 Bot 是否有发送附件权限

### 问题 4: 配额不足
**原因**: API credits 用完
**解决**: 访问 https://sunoapi.org 充值

---

## 📚 相关文件

- `clawdbot-integration.js` - Clawdbot 集成代码
- `discord-integration-optimized.js` - Discord 原生集成
- `SKILL.md` - 完整 API 文档
- `DISCORD_GUIDE.md` - Discord 使用指南

---

## 🎯 下一步

1. ✅ 集成到 Clawdbot
2. ✅ 测试触发词识别
3. ✅ 测试音乐生成流程
4. ✅ 测试 Discord 播放
5. 📝 收集用户反馈
6. 💡 优化提示词处理

---

**Created for Clawdbot** | **SunoAPI Integration** | **Status: Integrated** ✅
