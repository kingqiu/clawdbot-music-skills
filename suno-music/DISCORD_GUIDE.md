# Discord 集成使用指南 - Suno Music Skill

> **更新时间**: 2026-02-01 14:38
> **功能**: 支持在 Discord 中直接播放 AI 生成的音乐

---

## ✨ 新功能亮点

### 🎵 直接在 Discord 播放
- ✅ 自动下载音频文件
- ✅ 作为 Discord 附件发送
- ✅ 用户点击即可播放
- ✅ 美观的 Embed 卡片展示

### 📦 完整流程
1. 用户发送：`生成一首周杰伦风格的R&B`
2. Bot 回复：正在生成...（显示进度）
3. 生成完成：发送音频文件 + 美观卡片
4. 用户点击：直接在 Discord 播放

---

## 🚀 快速开始

### 1. 安装依赖
```bash
cd /usr/lib/node_modules/clawdbot/skills/suno-music
npm install
```

### 2. 集成到你的 Discord Bot

```javascript
const { Client, GatewayIntentBits } = require('discord.js');
const { handleDiscordMessage } = require('./discord-integration-optimized');

const discordClient = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

discordClient.on('messageCreate', async (message) => {
  if (message.author.bot) return; // 忽略机器人消息
  await handleDiscordMessage(message, message.channel);
});

discordClient.login('YOUR_DISCORD_BOT_TOKEN');
```

### 3. 测试
```bash
node test-discord-integration.js
```

---

## 💬 用户使用方式

### 基础用法
```
用户: 生成一首周杰伦风格的R&B，关于雨天
```

### 自定义风格
```
用户: 生成一首歌，标题：月光，风格：中国风古风，纯音乐
```

### 指定语言
```
用户: 帮我写一首中文流行歌曲，女声，清新风格
```

### 特定场景
```
用户: 生成一首适合午后阳光下听，带chill感觉的中文男声流行歌曲
```

---

## 📨 Discord 消息效果

### 生成中
```
🎵 正在生成音乐...
📝 提示词: 周杰伦风格的R&B，关于雨天
⏳ 预计等待时间: 1-2 分钟

_生成完成后会自动发送音频文件，请耐心等待..._
```

### 生成完成
发送包含：
- 📎 **音频文件附件**（可直接播放）
- 🎨 **美观的 Embed 卡片**
  - 歌曲标题
  - 风格标签
  - 时长
  - 提示词
  - 缩略图（如果有）

---

## ⚙️ 配置选项

### 触发关键词
默认触发词：
- `生成一首`
- `帮我写首`
- `创作音乐`
- `AI生成`

可以在 `discord-integration-optimized.js` 中修改：

```javascript
const triggers = ['你的', '自定义', '关键词'];
```

### 清理策略
- 音频文件在发送后 **1 分钟**自动删除
- 临时目录：`temp/`
- 可在代码中调整清理时间

---

## 🔧 技术细节

### 文件大小
- 平均：3-5 MB
- 时长：2-4 分钟
- 格式：MP3

### 下载速度
- 通常 5-10 秒
- 超时设置：60 秒

### Discord 限制
- 单个文件最大 25 MB ✅ 我们的文件远小于此
- 附件有效期：永久（只要消息存在）

---

## 📝 进阶功能

### 发送两个版本
Suno API 每次生成 2 首歌，可以都发送：

```javascript
// 下载并发送两个版本
for (const track of result.data) {
  const audioPath = await downloadAudio(track.audio_url, filename);
  await message.channel.send({
    files: [{ attachment: audioPath, name: `${track.title}.mp3` }]
  });
}
```

### 添加投票
让用户选择哪个版本更好：

```javascript
await message.channel.send({
  content: '🎉 两首歌曲已生成！你更喜欢哪一个？',
  files: [version1, version2]
}).then(msg => {
  msg.react('👍'); // 版本 1
  msg.react('❤️'); // 版本 2
});
```

### 添加歌词
如果有歌词，可以一起发送：

```javascript
await message.channel.send({
  content: `🎵 ${track.title}\n\n📝 歌词:\n${lyrics}`,
  files: [audioFile]
});
```

---

## ⚠️ 注意事项

### 存储空间
- 临时文件会自动清理
- 建议定期检查 `temp/` 目录
- 确保服务器有足够空间

### 网络延迟
- 下载时间取决于网络速度
- 超时设置：60 秒
- 失败会自动重试

### Discord API 限制
- 消息发送速率限制
- 大文件可能需要更长时间
- 建议添加错误处理

---

## 🐛 故障排除

### 下载失败
```
❌ 错误: 下载超时
```
**解决**：
- 检查网络连接
- 增加超时时间
- 使用备用 URL（`source_audio_url`）

### 文件过大
```
❌ 错误: 文件超过 25 MB
```
**解决**：
- 使用 `sourceStreamAudioUrl`（流式版本）
- 或只发送下载链接

### Discord 发送失败
```
❌ 错误: 无法发送消息
```
**解决**：
- 检查 Bot 权限
- 确认频道允许附件
- 查看错误日志

---

## 📚 相关文档

- `SKILL.md` - 完整 API 文档
- `USAGE.md` - 基础使用说明
- `UPDATE_SUMMARY.md` - 更新日志
- `discord-integration-optimized.js` - 完整代码

---

## 🎯 下一步优化

- [ ] 添加播放列表功能
- [ ] 支持歌词同步显示
- [ ] 添加音乐评分功能
- [ ] 支持用户自定义封面
- [ ] 添加音乐推荐算法

---

**Created for Clawdbot** | **SunoAPI Integration** | **Status: Ready** ✅
