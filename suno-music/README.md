# Suno Music Skill - Quick Start

> 快速开始使用 Suno 音乐生成技能

---

## 🎯 快速开始（3步）

### 1️⃣ 获取 API Key

访问 https://sunoapi.org/api-key 注册并获取 API Key

### 2️⃣ 配置

```bash
# 复制配置模板
cp config/suno.conf.template config/suno.conf

# 编辑配置
nano config/suno.conf
```

填写 API Key:
```bash
SUNO_API_KEY=你的API密钥
```

### 3️⃣ 测试

```bash
# 测试音乐生成
npm test

# 测试歌词生成
npm run test-lyrics
```

---

## 📂 文件结构

```
suno-music/
├── SKILL.md                    # 完整文档
├── README.md                   # 本文件
├── package.json                # 依赖配置
├── config/
│   ├── suno.conf.template      # 配置模板
│   └── suno.conf               # 实际配置（需要创建）
├── scripts/
│   ├── suno_client.js          # API 客户端
│   ├── generate.js             # 音乐生成示例
│   └── lyrics.js               # 歌词生成示例
└── output/                     # 输出目录（自动创建）
    ├── latest_generation.json  # 最新生成结果
    └── latest_lyrics.json      # 最新歌词结果
```

---

## 💻 命令参考

```bash
# 安装依赖
npm install

# 测试音乐生成
npm test

# 测试歌词生成
npm run test-lyrics

# 查看完整文档
cat SKILL.md
```

---

## 🎵 Discord 使用示例

### 基础生成
```
"生成一首周杰伦风格的R&B"
```

### 自定义模式
```
"生成一首歌，标题：月光，风格：中国风，纯音乐"
```

### 歌词生成
```
"帮我写一首关于夏天的歌词"
```

---

## ❓ 常见问题

**Q: API Key 在哪里获取？**
A: 访问 https://sunoapi.org/api-key

**Q: 生成一首歌需要多久？**
A: 通常 1-2 分钟，最长可能 10 分钟

**Q: 生成的文件会保存多久？**
A: 15 天，请及时下载

**Q: 如何查询剩余配额？**
A: 使用 `getRemainingCredits()` 方法

---

## 📚 更多信息

完整文档请查看: **SKILL.md**

---

**Created for Clawdbot** | **SunoAPI Integration**
