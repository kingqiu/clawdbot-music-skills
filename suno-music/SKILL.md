# Suno Music Skill

> AI 音乐生成技能 - 使用 SunoAPI (sunoapi.org) 实现音乐生成、歌词创作、音频处理等功能

**Last Updated:** 2026-02-01
**Status:** ✅ Ready for Testing
**API Provider:** https://sunoapi.org

---

## 🎵 功能特性

### 核心功能
- ✅ **文本生成音乐** - 通过描述生成完整歌曲
- ✅ **歌词生成** - AI 创作歌词
- ✅ **自定义模式** - 指定风格、标题、歌词生成音乐
- ✅ **纯音乐生成** - 生成无歌词的背景音乐
- ✅ **音频延长** - 延长现有音乐长度
- ✅ **人声分离** - 提取人声或伴奏
- ✅ **配额管理** - 实时查询剩余 credits

### 模型支持
- **V4** - 最高音质，最长 4 分钟
- **V4_5** - 高级功能，最长 8 分钟
- **V4_5PLUS** - 更丰富音效，最长 8 分钟
- **V4_5ALL** - 更好歌曲结构，最长 8 分钟
- **V5** - 更快生成，更佳音质，最长 8 分钟

---

## 📦 安装配置

### 1. 获取 API Key

访问 https://sunoapi.org/api-key 注册并获取 API Key

### 2. 配置文件

```bash
# 复制配置模板
cp /usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf.template \
   /usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf

# 编辑配置文件
nano /usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf
```

填写你的 API Key:
```bash
SUNO_API_KEY=your_actual_api_key_here
```

### 3. 安装依赖

```bash
cd /usr/lib/node_modules/clawdbot/skills/suno-music
npm install
```

### 4. 测试

```bash
# 测试音乐生成
npm test

# 测试歌词生成
npm run test-lyrics
```

---

## 🚀 使用方法

### 在 Discord 中使用

#### 基础音乐生成
```
用户: "生成一首周杰伦风格的R&B，关于雨天"
```

#### 自定义模式
```
用户: "生成一首歌，标题：月光，风格：中国风古风，纯音乐"
```

#### 歌词生成
```
用户: "帮我写一首关于夏天的歌词，风格要轻快"
```

#### 音频延长
```
用户: "延长这首音乐 [audio_id]"
```

#### 人声分离
```
用户: "把这首歌的人声分离出来 [audio_id]"
```

#### 查询配额
```
用户: "还剩多少音乐生成配额？"
```

---

## 💻 代码示例

### 生成音乐

```javascript
const SunoAPIClient = require('./scripts/suno_client');

const client = new SunoAPIClient(apiKey);

// 简单模式
const taskId = await client.generateMusic({
  prompt: 'A peaceful acoustic guitar melody with soft vocals, folk style',
  customMode: false,
  instrumental: false,
  model: 'V4_5'
});

// 等待完成
const result = await client.waitForCompletion(taskId);
console.log('音频URL:', result.data[0].audio_url);
```

### 自定义模式

```javascript
const taskId = await client.generateMusic({
  prompt: 'Traditional Chinese folk song',
  customMode: true,
  style: 'Chinese traditional, guzheng, erhu, folk',
  title: '月光',
  instrumental: true,
  model: 'V4_5'
});
```

### 生成歌词

```javascript
const taskId = await client.generateLyrics(
  'A song about summer, beach, and happy memories'
);

const result = await client.waitForCompletion(taskId);
console.log('歌词:', result.data[0].text);
```

### 查询配额

```javascript
const credits = await client.getRemainingCredits();
console.log('剩余配额:', credits);
```

---

## 📊 API 参考

### 核心方法

#### `generateMusic(options)`
生成音乐

**参数:**
- `prompt` (string) - 音乐描述
- `customMode` (boolean) - 是否自定义模式
- `style` (string) - 风格标签（customMode 时必填）
- `title` (string) - 标题（customMode 时必填）
- `instrumental` (boolean) - 是否纯音乐
- `model` (string) - 模型版本
- `callBackUrl` (string) - 回调 URL

**返回:** `taskId` (string)

---

#### `generateLyrics(prompt)`
生成歌词

**参数:**
- `prompt` (string) - 歌词主题

**返回:** `taskId` (string)

---

#### `getTaskStatus(taskId)`
查询任务状态

**参数:**
- `taskId` (string) - 任务 ID

**返回:** 任务状态对象
```json
{
  "taskId": "xxx",
  "status": "SUCCESS", // PENDING | GENERATING | SUCCESS | FAILED
  "response": {
    "data": [
      {
        "id": "audio_id",
        "audio_url": "https://...",
        "title": "Song Title",
        "tags": "folk, acoustic",
        "duration": 180.5
      }
    ]
  }
}
```

---

#### `waitForCompletion(taskId, maxWaitTime, interval, onProgress)`
等待任务完成

**参数:**
- `taskId` (string) - 任务 ID
- `maxWaitTime` (number) - 最大等待时间（秒）
- `interval` (number) - 轮询间隔（毫秒）
- `onProgress` (function) - 进度回调

**返回:** 生成结果对象

---

#### `getRemainingCredits()`
查询剩余配额

**返回:** `credits` (number)

---

#### `extendAudio(audioId, options)`
延长音频

**参数:**
- `audioId` (string) - 音频 ID
- `defaultParamFlag` (boolean) - 使用默认参数
- `prompt` (string) - 延长提示
- `continueAt` (number) - 从第几秒开始延长
- `model` (string) - 模型版本

**返回:** `taskId` (string)

---

#### `separateVocals(taskId, audioId)`
分离人声和伴奏

**参数:**
- `taskId` (string) - 原任务 ID
- `audioId` (string) - 音频 ID

**返回:** `taskId` (string)

---

## 🎯 Discord 集成示例

### 消息处理流程

```javascript
const SunoAPIClient = require('./scripts/suno_client');

async function handleDiscordMessage(message) {
  const client = new SunoAPIClient(process.env.SUNO_API_KEY);

  // 1. 检查配额
  const credits = await client.getRemainingCredits();
  if (credits < 1) {
    return message.reply('❌ 配额不足，请充值');
  }

  // 2. 生成音乐
  const taskId = await client.generateMusic({
    prompt: 'A Jay Chou style R&B song about rainy day',
    customMode: false,
    model: 'V4_5'
  });

  // 3. 立即回复用户
  await message.reply('🎵 正在生成音乐...预计需要 1-2 分钟');

  // 4. 后台等待完成
  const result = await client.waitForCompletion(taskId);

  // 5. 发送结果
  const track = result.data[0];
  await message.channel.send(
    `✅ 生成完成！\n` +
    `🎵 ${track.title}\n` +
    `🎧 ${track.audio_url}`
  );
}
```

---

## ⚙️ 环境变量

| 变量名 | 必填 | 说明 | 默认值 |
|--------|------|------|--------|
| `SUNO_API_KEY` | ✅ | SunoAPI Key | - |
| `SUNO_API_BASE_URL` | ❌ | API Base URL | https://api.sunoapi.org/api/v1 |
| `SUNO_DEFAULT_MODEL` | ❌ | 默认模型 | V4_5 |
| `SUNO_TIMEOUT` | ❌ | 超时时间（秒） | 600 |
| `SUNO_POLL_INTERVAL` | ❌ | 轮询间隔（毫秒） | 30000 |
| `SUNO_CALLBACK_URL` | ❌ | 回调 URL | - |

---

## 📝 提示词优化建议

### 好的提示词
- ✅ "A peaceful acoustic guitar melody with soft vocals, folk style, melancholic and romantic"
- ✅ "Upbeat electronic dance track with synth leads, high energy, 128 BPM"
- ✅ "Traditional Chinese guzheng and erhu instrumental, slow tempo, meditative"

### 避免的提示词
- ❌ "一首歌"（太模糊）
- ❌ "快又慢的歌"（矛盾）
- ❌ 过长的描述（超过限制）

---

## 🚧 限制说明

### 字符限制
- **V4**: prompt 最多 3000 字符
- **V4_5 / V4_5PLUS / V4_5ALL / V5**: prompt 最多 5000 字符
- **V4**: style 最多 200 字符
- **V4_5 / V4_5PLUS / V5**: style 最多 1000 字符

### 文件存储
- 生成的音频文件保存 **15 天**
- 15 天后自动删除
- 建议及时下载到本地

---

## 🔗 相关链接

- **官方文档**: https://docs.sunoapi.org
- **API Key 获取**: https://sunoapi.org/api-key
- **Suno 官网**: https://suno.ai
- **支持邮箱**: support@sunoapi.org

---

## 💰 成本说明

SunoAPI 采用按量付费模式：
- 具体价格请查看官网定价
- 建议先小额充值测试
- 可以通过 `getRemainingCredits()` 查询余额

---

## 🐛 故障排除

### API Key 无效
```
❌ 错误: SUNO_API_KEY is required
```
**解决**: 检查 `config/suno.conf` 文件是否正确配置

### 配额不足
```
❌ 配额不足，请充值
```
**解决**: 访问 https://sunoapi.org 充值

### 生成超时
```
❌ Generation timeout after 600 seconds
```
**解决**:
- 检查网络连接
- 增加 `SUNO_TIMEOUT` 值
- 查看任务是否实际完成

---

## 📚 更新日志

### 2026-02-01
- ✅ 初始版本发布
- ✅ 支持音乐生成
- ✅ 支持歌词生成
- ✅ 支持音频延长
- ✅ 支持人声分离
- ✅ Discord 集成准备

---

## 📄 许可证

MIT License

---

**Created for Clawdbot** | **SunoAPI Integration** | **Status: Ready for Testing** ✅
