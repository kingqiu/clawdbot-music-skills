#!/bin/bash
# Music Genre Finder Skill - 测试脚本
# 测试日期：2026-02-01

echo "🎵 Music Genre Finder Skill - 功能测试"
echo "======================================"
echo ""

# 测试 1：精确查询 - 主分类
echo "📝 测试 1: 查询主分类 'Ambient'"
python3 /usr/lib/node_modules/clawdbot/skills/music-genre/scripts/query_genre.py "Ambient"
echo ""
echo "---"
echo ""

# 测试 2：精确查询 - 子分类
echo "📝 测试 2: 查询子分类 'Shoegaze'"
python3 /usr/lib/node_modules/clawdbot/skills/music-genre/scripts/query_genre.py "Shoegaze"
echo ""
echo "---"
echo ""

# 测试 3：精确查询 - 孙分类
echo "📝 测试 3: 查询孙分类 'Vaporwave'"
python3 /usr/lib/node_modules/clawdbot/skills/music-genre/scripts/query_genre.py "Vaporwave"
echo ""
echo "---"
echo ""

# 测试 4：智能推荐 - 深夜写代码
echo "📝 测试 4: 推荐 '深夜，写代码，专注'"
python3 /usr/lib/node_modules/clawdbot/skills/music-genre/scripts/recommend_genre.py "深夜，写代码，专注"
echo ""
echo "---"
echo ""

# 测试 5：智能推荐 - 运动场景
echo "📝 测试 5: 推荐 '运动，跑步，健身'"
python3 /usr/lib/node_modules/clawdbot/skills/music-genre/scripts/recommend_genre.py "运动，跑步，健身"
echo ""
echo "---"
echo ""

# 测试 6：集成 API - 查询
echo "📝 测试 6: 集成 API 查询 'Dream Pop' (JSON 格式)"
python3 /usr/lib/node_modules/clawdbot/skills/music-genre/scripts/integration_api.py --action query --input "Dream Pop" --format json
echo ""
echo "---"
echo ""

# 测试 7：集成 API - 推荐
echo "📝 测试 7: 集成 API 推荐 'emo，治愈' (JSON 格式)"
python3 /usr/lib/node_modules/clawdbot/skills/music-genre/scripts/integration_api.py --action recommend --input "emo，治愈" --format json
echo ""
echo "---"
echo ""

# 测试 8：集成 API - Suno 格式化
echo "📝 测试 8: 集成 API Suno 格式化 '电子，科技感' (JSON 格式)"
python3 /usr/lib/node_modules/clawdbot/skills/music-genre/scripts/integration_api.py --action format-suno --input "电子，科技感" --format json
echo ""
echo "---"
echo ""

# 测试 9：不存在的风格
echo "📝 测试 9: 查询不存在的风格 'FakeGenre123'"
python3 /usr/lib/node_modules/clawdbot/skills/music-genre/scripts/query_genre.py "FakeGenre123"
echo ""
echo "---"
echo ""

# 测试 10：无法识别的场景
echo "📝 测试 10: 推荐无法识别的场景 'xyz123'"
python3 /usr/lib/node_modules/clawdbot/skills/music-genre/scripts/recommend_genre.py "xyz123"
echo ""
echo "---"
echo ""

echo "✅ 测试完成！"
