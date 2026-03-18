#!/bin/bash
# 集成测试脚本 - Suno Music + Music Genre Finder
# 测试智能风格匹配功能

echo "🎵 Suno Music + Music Genre Finder 集成测试"
echo "============================================"
echo ""

# 测试 1: 深夜场景
echo "📝 测试 1: 生成适合深夜的歌"
node /usr/lib/node_modules/clawdbot/skills/suno-music/scripts/generate_with_genre_matching.js \
  "一首适合深夜的歌，安静，放松"
echo ""
echo "---"
echo ""

# 测试 2: 运动场景
echo "📝 测试 2: 生成运动时听的歌"
node /usr/lib/node_modules/clawdbot/skills/suno-music/scripts/generate_with_genre_matching.js \
  "一首适合跑步时听的歌，有活力"
echo ""
echo "---"
echo ""

# 测试 3: 禁用风格匹配（已有风格）
echo "📝 测试 3: 已有风格，禁用智能匹配"
node /usr/lib/node_modules/clawdbot/skills/suno-music/scripts/generate_with_genre_matching.js \
  "A heavy metal song about war" --no-genre-matching
echo ""
echo "---"
echo ""

echo "✅ 集成测试完成！"
