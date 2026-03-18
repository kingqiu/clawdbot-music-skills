# Suno Music Skill - 快速参考

> **快速查询卡片** - 常用命令和配置

---

## ⚡ 快速开始

### Discord 使用
```bash
"生成一首歌，陈奕迅风格的粤语歌曲，适合在阴天听"
```

### 手动运行
```bash
/usr/lib/node_modules/clawdbot/skills/suno-music/generate_and_send.sh \
  "Upbeat country song in English, male vocals"
```

---

## 🔑 关键配置

| 配置项 | 值 |
|--------|-----|
| API Key | `da589024bf510e107ac2112f624e17fc` |
| 配置文件 | `/usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf` |
| 默认模型 | `V4_5` |
| 超时时间 | 180 秒 |
| 临时目录 | `temp/` |
| 清理延迟 | 60 秒 |

---

## 💬 触发关键词

- ✅ "生成一首歌"
- ✅ "生成一首"
- ✅ "帮我写首"
- ✅ "创作音乐"
- ✅ "AI生成"
- ✅ "suno"

---

## 🌍 语言提示词技巧

### 英文歌曲（必须纯英文）
```bash
✅ "Upbeat country song in English, male vocals, sunny theme"
❌ "生成一首英文乡村歌曲"  # 会生成中文
```

### 中文歌曲
```bash
✅ "陈奕迅风格的粤语歌曲，适合在阴天听，伤感，深情"
✅ "周杰伦风格的R&B，关于雨天"
```

---

## 📁 核心文件

```
/usr/lib/node_modules/clawdbot/skills/suno-music/
├── generate_and_send.sh        ⭐ 全自动脚本
├── scripts/suno_client.js       ✅ API 客户端
├── config/suno.conf             🔑 配置文件
├── CONFIGURATION.md             📚 完整文档
└── temp/                        🗂️ 临时文件
```

---

## 🐛 常见问题

| 问题 | 解决方案 |
|------|---------|
| 生成中文歌曲而非英文 | 使用纯英文提示词 |
| 自动发送失败 | 检查 `--target "current"` 参数 |
| 配额不足 | 访问 https://sunoapi.org 充值 |
| 文件堆积 | 手动清理 `rm -f temp/*.mp3` |

---

## 📊 测试歌曲

1. **午后阳光** - 中文 Chill R&B（3:22）
2. **Sunny Country Day** - 英文乡村（2:37）
3. **Sunny Days & Open Roads** - 英文欢快（2:58）
4. **阴天也记得你** - 粤语伤感（3:43）

---

## 🔗 相关链接

- **官方**: https://sunoapi.org
- **文档**: https://docs.sunoapi.org
- **充值**: https://sunoapi.org/api-key
- **完整配置**: `CONFIGURATION.md`

---

**最后更新**: 2026-02-01 15:33
