# Suno Music Skill - 使用说明

> **更新时间**: 2026-02-01
> **状态**: ✅ 已测试可用
> **API**: SunoAPI (sunoapi.org)

---

## 📦 快速开始

### 1. API Key 配置
API Key 已配置在: `config/suno.conf`

### 2. 测试生成
```bash
cd /usr/lib/node_modules/clawdbot/skills/suno-music

# 测试中文歌曲生成
node simple-test.js
```

---

## 🎵 使用示例

### Discord 中直接使用

用户发送：
```
生成一首周杰伦风格的R&B，关于雨天
```

系统会：
1. 创建音乐生成任务
2. 轮询查询进度（每 10 秒）
3. 完成后发送歌曲链接

---

## 💻 代码示例

### 基础用法

```javascript
const SunoAPIClient = require('./scripts/suno_client');

const client = new SunoAPIClient(apiKey);

// 简单模式
const taskId = await client.generateMusic({
  prompt: 'A peaceful acoustic guitar melody',
  customMode: false,
  instrumental: true,
  model: 'V4_5'
});

// 等待完成
const result = await client.waitForCompletion(taskId);

// 显示结果
result.data.forEach(track => {
  console.log('标题:', track.title);
  console.log('时长:', track.duration, '秒');
  console.log('下载:', track.audio_url);
});
```

### 自定义模式（中文）

```javascript
const taskId = await client.generateMusic({
  prompt: '一首适合午后阳光下听，带chill感觉的中文男声流行歌曲',
  customMode: true,
  style: 'Chinese Pop, Chill, R&B, Male Vocals, Acoustic Guitar',
  title: '午后阳光',
  instrumental: false,
  model: 'V4_5'
});

const result = await client.waitForCompletion(taskId, 180, 10000);
```

---

## 📊 API 数据格式说明

### 重要：API 返回结构
SunoAPI 的成功响应格式为：
```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "taskId": "xxx",
    "status": "SUCCESS",
    "response": {
      "sunoData": [
        {
          "id": "歌曲ID",
          "audioUrl": "下载链接",
          "title": "标题",
          "tags": "风格",
          "duration": 202.68
        }
      ]
    }
  }
}
```

客户端会自动将 `sunoData` 转换为标准 `data` 格式。

---

## ⚙️ 配置参数

### 模型选择
- `V4` - 最多 4 分钟，增强人声
- `V4_5` - 最多 8 分钟，智能提示（推荐）
- `V4_5PLUS` - 最多 8 分钟，丰富音效
- `V4_5ALL` - 最多 8 分钟，更好结构
- `V5` - 最多 8 分钟，最新最快

### 轮询配置
- `maxWaitTime`: 最大等待时间（秒，默认 600）
- `interval`: 轮询间隔（毫秒，默认 30000）

---

## 📝 Discord 集成提示词

创建 Discord 集成时，建议的触发关键词：
- "生成一首歌"
- "帮我写首歌"
- "创作音乐"
- "AI生成音乐"

---

## 🔗 相关链接

- 官方文档: https://docs.sunoapi.org
- API Key: https://sunoapi.org/api-key
- 官网: https://sunoapi.org

---

**Created for Clawdbot** | **SunoAPI Integration** | **Status: Ready** ✅
