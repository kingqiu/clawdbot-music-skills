# Music Genre Finder

智能音乐风格查询助手 - 基于 RateYourMusic 的 5947 个音乐风格数据库

## 触发方式

### Discord 中直接对话
- "查一下 Shoegaze"
- "什么是 Vaporwave？"
- "Dark Ambient 有什么子分类？"
- "推荐适合深夜写代码的音乐风格"

### 编程接口（其他 Skill 调用）
```bash
python3 /usr/lib/node_modules/clawdbot/skills/music-genre/scripts/integration_api.py \
  --action recommend \
  --keywords "深夜,写代码,专注"
```

## 功能

### 1. 精确查询
- 查询风格的基本信息（名称、描述、链接）
- 显示风格的层级关系（父分类、子分类）
- 提供直达 RateYourMusic 的链接

### 2. 智能推荐
- 根据场景（写代码、运动、深夜）推荐风格
- 根据情绪（emo、治愈、兴奋）推荐风格
- 根据氛围（空灵、暗黑、科技感）推荐风格

### 3. 层级探索
- 浏览主分类的所有子分类
- 像文件树一样展开/折叠风格分支

### 4. Suno 集成
- 自动为 Suno 音乐生成选择合适的风格标签
- 构建专业的音乐生成 prompt
- 提供风格组合建议

## 数据来源

RateYourMusic Genres (https://rateyourmusic.com/genres/)
- 数据抓取时间：2026-01-31
- 风格总数：5947 个
- 主分类：49 个
- 更新频率：每月一次

## 依赖 Skills

- suno-music: 音乐生成（自动风格选择）
- (未来) homework-tutor: 音乐教育
- (未来) shopping-comparison: 音乐专辑推荐

## 作者

基于 joeseesun/music-genre-finder 改造
改造者：Clawdbot Skill System
