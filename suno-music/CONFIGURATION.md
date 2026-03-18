# Suno Music Skill - 完整配置文档

> **创建时间**: 2026-02-01 15:33
> **最后更新**: 2026-02-01 15:33
> **状态**: ✅ 已配置并测试通过

---

## 📋 目录

1. [API 配置](#api-配置)
2. [文件结构](#文件结构)
3. [使用方式](#使用方式)
4. [技术细节](#技术细节)
5. [故障排除](#故障排除)
6. [维护记录](#维护记录)

---

## 🔑 API 配置

### SunoAPI 账户信息

**提供商**: https://sunoapi.org

**API Key**:
```
da589024bf510e107ac2112f624e17fc
```

**配置文件**:
```
/usr/lib/node_modules/clawdbot/skills/suno-music/config/suno.conf
```

**配置内容**:
```bash
# Suno Music Skill Configuration
# API Key 配置完成时间：2026-02-01 14:21

SUNO_API_KEY=da589024bf510e107ac2112f624e17fc
SUNO_API_BASE_URL=https://api.sunoapi.org/api/v1
SUNO_DEFAULT_MODEL=V4_5
SUNO_TIMEOUT=600
SUNO_POLL_INTERVAL=30000
```

**充值记录**:
- 时间：2026-02-01 14:59
- 金额：36.5 元
- 用途：AI 音乐生成服务

---

## 📁 文件结构

### 核心文件

```
/usr/lib/node_modules/clawdbot/skills/suno-music/
├── config/
│   ├── suno.conf                  # ✅ API 配置文件
│   └── suno.conf.template         # 配置模板
│
├── scripts/
│   ├── suno_client.js             # ✅ SunoAPI 客户端（已修复）
│   ├── generate.js                # 生成示例
│   └── lyrics.js                  # 歌词生成示例
│
├── temp/                          # 临时文件目录（自动清理）
│
├── generate_and_send.sh           # ⭐ 全自动生成+发送脚本
├── auto-send.js                   # JS 版本自动发送
├── clawdbot-integration.js        # Clawdbot 集成代码
├── session-handler.js             # 会话内处理
│
├── SKILL.md                       # 完整 API 文档（8.3K）
├── USAGE.md                       # 快速使用指南（2.9K）
├── CLAWDBOT_INTEGRATION.md        # 集成指南（3.9K）
├── DISCORD_GUIDE.md               # Discord 使用指南（5.0K）
├── INTEGRATION_COMPLETE.md        # 完成报告（3.2K）
├── COMPLETION_REPORT.md           # 最终报告（5.1K）
├── FINAL_SUMMARY.md               # 项目总结（4.5K）
├── UPDATE_SUMMARY.md              # 更新日志（4.2K）
├── OPTIMIZATION_LOG.md            # 优化记录（4.8K）
└── CONFIGURATION.md               # 本文件（配置文档）
```

### 已生成的测试歌曲

1. **午后阳光** (2026-02-01 14:22)
   - 风格：Chinese Pop, Chill, R&B, Male Vocals
   - 时长：3:22
   - 文件：已清理

2. **Sunny Country Day** (2026-02-01 14:52)
   - 风格：Country, English, Male Vocals, Upbeat
   - 时长：2:37
   - 文件：已清理

3. **Sunny Days & Open Roads** (2026-02-01 15:03)
   - 风格：Country, English, Male Vocals, Upbeat, Feel-good
   - 时长：2:58
   - 文件：已清理

4. **阴天也记得你** (2026-02-01 15:21)
   - 风格：陈奕迅风格，粤语，伤感，深情，钢琴伴奏
   - 时长：3:43
   - 文件：已清理

---

## 💬 使用方式

### Discord 直接触发（推荐）

**触发关键词**:
- "生成一首歌"
- "生成一首"
- "帮我写首"
- "创作音乐"
- "AI生成"
- "suno"

**使用示例**:

```bash
# 中文歌曲
"生成一首歌，陈奕迅风格的粤语歌曲，适合在阴天听"

# 英文歌曲（必须用纯英文提示词）
"生成一首歌，Upbeat country song in English, male vocals, sunny day theme"

# 纯音乐
"生成一首纯音乐，钢琴，安静，适合学习"

# 古风
"生成一首歌，中国风古风，女声，温柔，关于月光"
```

### 手动运行脚本

**全自动脚本**（推荐）:
```bash
/usr/lib/node_modules/clawdbot/skills/suno-music/generate_and_send.sh \
  "陈奕迅风格的粤语歌曲，适合在阴天听，伤感，深情"
```

**特点**:
- ✅ 立即发送"正在生成..."消息
- ✅ 完成后自动发送到 Discord
- ✅ 自动清理临时文件

**测试脚本**:
```bash
cd /usr/lib/node_modules/clawdbot/skills/suno-music

# 验证 API 连接
node verify-skill.js

# 测试 Discord 集成
node test-discord-integration.js

# 快速生成测试
node generate-english.js
```

---

## 🔧 技术细节

### API 数据结构

**返回格式**:
```json
{
  "code": 200,
  "data": {
    "taskId": "xxx",
    "status": "SUCCESS",
    "response": {
      "sunoData": [
        {
          "id": "歌曲ID",
          "audioUrl": "下载链接",
          "title": "标题",
          "tags": "风格标签",
          "duration": 202.68,
          "imageUrl": "封面图片"
        }
      ]
    }
  }
}
```

**重要修复**:
- API 返回 `sunoData`，需要转换为标准 `data` 格式
- 已在 `suno_client.js` 的 `waitForCompletion()` 方法中修复

### callBackUrl 必填问题

**问题**: API 要求必须提供 `callBackUrl` 参数

**解决方案**: 使用默认假地址
```javascript
payload.callBackUrl = options.callBackUrl || 'https://example.com/suno-callback';
```

### 轮询机制

**配置**:
- 轮询间隔：10 秒（可调整）
- 超时时间：180 秒（3 分钟）
- 进度更新：每 30 秒

**状态流转**:
```
PENDING → GENERATING → SUCCESS/FAILED
```

### 临时文件管理

**目录**: `/usr/lib/node_modules/clawdbot/skills/suno-music/temp/`

**命名规则**: `suno_<timestamp>_<id前8位>.mp3`

**清理策略**:
- 发送成功后 60 秒自动删除
- 避免磁盘空间占用

---

## 🐛 故障排除

### 问题 1: 生成的语言不对

**现象**: 要求英文歌曲，但生成的是中文

**原因**: 提示词混合了中英文，API 根据主要语言决定

**解决方案**:
```bash
# ❌ 错误方式
"生成一首英文乡村歌曲，男声，欢快"

# ✅ 正确方式（纯英文）
"Upbeat country song in English, male vocals, upbeat and happy"
```

### 问题 2: 自动发送失败

**错误信息**:
```
error: required option '-t, --target <dest>' not specified
```

**原因**: `clawdbot message send` 命令缺少 `--target` 参数

**解决方案**:
```bash
# ✅ 正确命令
clawdbot message send \
  --channel discord \
  --target "current" \
  --message "..." \
  --file-path "..." \
  --filename "..."
```

**已修复**: 在 `generate_and_send.sh` 中已添加

### 问题 3: 生成超时

**现象**: 超过 2-3 分钟没有完成

**可能原因**:
- API 服务器繁忙
- 网络连接不稳定
- 提示词过于复杂

**解决方案**:
1. 等待几分钟后重试
2. 简化提示词
3. 检查网络连接

### 问题 4: 配额不足

**错误信息**:
```
❌ 生成失败: HTTP 429: Insufficient credits
```

**解决方案**:
1. 访问 https://sunoapi.org 充值
2. 查询剩余配额：使用 `getRemainingCredits()` 方法
3. 当前充值记录：36.5 元（2026-02-01）

### 问题 5: 临时文件堆积

**检查**:
```bash
ls -lh /usr/lib/node_modules/clawdbot/skills/suno-music/temp/
```

**手动清理**:
```bash
rm -f /usr/lib/node_modules/clawdbot/skills/suno-music/temp/*.mp3
```

**预防**:
- 确保自动清理脚本正常运行
- 定期检查磁盘空间

---

## 📊 维护记录

### 2026-02-01 - 初始配置和测试

**完成项目**:
1. ✅ API Key 配置和验证
2. ✅ 数据结构修复（`sunoData` → `data`）
3. ✅ callBackUrl 必填问题解决
4. ✅ Discord 集成和优化
5. ✅ 自动发送脚本创建
6. ✅ 4 首歌曲成功生成测试
7. ✅ 文档完善（8 个文档文件）

**技术债务**:
- [ ] 实现真正的后台任务队列
- [ ] 添加进度回调机制
- [ ] 支持生成两个版本供选择
- [ ] 添加歌词显示功能

### 已知问题

1. **自动发送脚本依赖 clawdbot 命令**
   - 当前：使用 `clawdbot message send`
   - 改进：可以直接调用 Discord API

2. **提示词语言敏感性**
   - 当前：需要纯英文提示词才能生成英文歌曲
   - 改进：添加语言检测和转换

3. **没有实时进度反馈**
   - 当前：只在开始和结束时通知
   - 改进：添加进度条或百分比

---

## 🔗 相关链接

**官方资源**:
- SunoAPI 官网: https://sunoapi.org
- API 文档: https://docs.sunoapi.org
- API Key 管理: https://sunoapi.org/api-key

**内部文档**:
- SKILL.md - 完整 API 文档
- USAGE.md - 快速使用指南
- DISCORD_GUIDE.md - Discord 使用指南
- CLAWDBOT_INTEGRATION.md - 集成说明

**测试脚本**:
- verify-skill.js - API 验证
- test-discord-integration.js - Discord 测试
- generate-english.js - 英文歌曲生成测试

---

## 📝 快速参考

### 常用命令

```bash
# 验证配置
cd /usr/lib/node_modules/clawdbot/skills/suno-music
node verify-skill.js

# 查看临时文件
ls -lh temp/

# 手动清理
rm -f temp/*.mp3

# 查看日志
tail -f /tmp/suno_*.log

# 测试生成
./generate_and_send.sh "测试提示词"
```

### 关键参数

| 参数 | 值 | 说明 |
|------|------|------|
| SUNO_API_KEY | da589024... | API 密钥 |
| SUNO_API_BASE_URL | https://api.sunoapi.org/api/v1 | API 端点 |
| SUNO_DEFAULT_MODEL | V4_5 | 默认模型 |
| SUNO_TIMEOUT | 600 | 超时时间（秒） |
| SUNO_POLL_INTERVAL | 30000 | 轮询间隔（毫秒） |

### 支持的模型

- **V4** - 最多 4 分钟，增强人声
- **V4_5** - 最多 8 分钟，智能提示（推荐）
- **V4_5PLUS** - 最多 8 分钟，丰富音效
- **V4_5ALL** - 最多 8 分钟，更好结构
- **V5** - 最多 8 分钟，最新最快

---

**文档版本**: 1.0
**最后更新**: 2026-02-01 15:33
**维护者**: 阿爪（Clawdbot AI Agent）

---

*本文档记录了 Suno Music Skill 的完整配置信息，便于后续维护和故障排除。*
