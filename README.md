# Clawdbot Music Skills 🎵

Clawdbot 音乐相关技能集合，包括 AI 音乐生成和音乐风格查询。

## 📦 包含的 Skills

### 1. suno-music 🎶

**AI 音乐生成技能** - 使用 SunoAPI 实现音乐生成、歌词创作、音频处理等功能

**功能特性：**
- ✅ 文本生成音乐 - 通过描述生成完整歌曲
- ✅ 歌词生成 - AI 创作歌词
- ✅ 自定义模式 - 指定风格、标题、歌词生成音乐
- ✅ 纯音乐生成 - 生成无歌词的背景音乐
- ✅ 音频延长 - 延长现有音乐长度
- ✅ 人声分离 - 提取人声或伴奏
- ✅ 配额管理 - 实时查询剩余 credits

**支持的模型：**
- V4 - 最高音质，最长 4 分钟
- V4_5 - 高级功能，最长 8 分钟
- V4_5PLUS - 更丰富音效，最长 8 分钟
- V4_5ALL - 更好歌曲结构，最长 8 分钟
- V5 - 更快生成，更佳音质，最长 8 分钟

**快速开始：**
```bash
cd suno-music

# 1. 获取 API Key
# 访问 https://sunoapi.org/api-key

# 2. 配置
cp config/suno.conf.template config/suno.conf
nano config/suno.conf  # 填写你的 API Key

# 3. 安装依赖
npm install

# 4. 测试
npm test
```

### 2. music-genre 🎼

**智能音乐风格查询助手** - 基于 RateYourMusic 的 5947 个音乐风格数据库

**功能特性：**
- ✅ 精确查询 - 查询风格的基本信息、层级关系
- ✅ 智能推荐 - 根据场景/情绪推荐音乐风格
- ✅ 层级探索 - 浏览主分类的所有子分类
- ✅ Suno 集成 - 自动为 Suno 音乐生成选择合适的风格标签

**数据来源：**
- RateYourMusic Genres (https://rateyourmusic.com/genres/)
- 数据抓取时间：2026-01-31
- 风格总数：5947 个
- 主分类：49 个

**使用示例：**
```bash
cd music-genre

# 查询风格
python3 scripts/integration_api.py --action query --name "Shoegaze"

# 推荐风格
python3 scripts/integration_api.py --action recommend --keywords "深夜,写代码,专注"
```

## 🚀 安装方式

### 方式 A：克隆整个仓库

```bash
git clone https://github.com/kingqiu/clawdbot-music-skills.git ~/clawd/music-skills
cd ~/clawd/music-skills
```

### 方式 B：单独安装某个 skill

```bash
# 只安装 suno-music
git clone --depth 1 --filter=blob:none --sparse https://github.com/kingqiu/clawdbot-music-skills.git ~/clawd/music-skills
cd ~/clawd/music-skills
git sparse-checkout set suno-music

# 只安装 music-genre
git sparse-checkout set music-genre
```

## 📋 前置要求

### suno-music

- ✅ Node.js 18+
- ✅ npm 或 yarn
- ✅ SunoAPI Key（从 https://sunoapi.org/api-key 获取）

### music-genre

- ✅ Python 3.8+
- ✅ 依赖包（见各 skill 的 requirements.txt）

## 🔧 配置说明

### suno-music 配置

编辑 `suno-music/config/suno.conf`：

```bash
# 必填
SUNO_API_KEY=your_api_key_here

# 可选
SUNO_DEFAULT_MODEL=V4_5
SUNO_TIMEOUT=600
SUNO_POLL_INTERVAL=30000
```

### music-genre 配置

无需额外配置，开箱即用。

## 📖 使用文档

详细使用文档请查看各个 skill 目录下的 `SKILL.md` 文件：

- [suno-music/SKILL.md](suno-music/SKILL.md)
- [music-genre/SKILL.md](music-genre/SKILL.md)

## 🔗 相关链接

### suno-music

- 官方文档：https://docs.sunoapi.org
- API Key 获取：https://sunoapi.org/api-key
- Suno 官网：https://suno.ai

### music-genre

- RateYourMusic：https://rateyourmusic.com/genres/

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License - 详见各个 skill 目录下的 LICENSE 文件

## 🐛 故障排查

### suno-music

**Q: API Key 无效？**
- 检查 `config/suno.conf` 文件是否正确配置
- 确认 API Key 是否从 https://sunoapi.org/api-key 获取

**Q: 配额不足？**
- 访问 https://sunoapi.org 充值
- 使用 `getRemainingCredits()` 查询余额

**Q: 生成超时？**
- 检查网络连接
- 增加 `SUNO_TIMEOUT` 值

### music-genre

**Q: 数据库加载失败？**
- 检查 Python 版本是否 >= 3.8
- 安装依赖：`pip install -r requirements.txt`

**Q: 风格查询不到？**
- 确认风格名称拼写正确
- 尝试使用英文搜索

## 📊 版本历史

### 2026-03-18
- ✅ 初始发布
- ✅ suno-music skill（v1.0.0）
- ✅ music-genre skill（v1.0.0）
- ✅ GitHub 仓库创建

## 📞 联系方式

- GitHub: [@kingqiu](https://github.com/kingqiu)
- Discord: 克克老板

## 🌟 Star History

如果这个项目对你有帮助，请给个 Star ⭐

---

**Made with ❤️ for Clawdbot Community**
