#!/usr/bin/env python3
"""
Music Genre Recommendation Script
功能：根据场景/情绪/氛围推荐音乐风格
"""

import json
import sys
from pathlib import Path

# 配置路径
CONFIG_DIR = Path(__file__).parent.parent / "config"
KEYWORDS_FILE = CONFIG_DIR / "keywords_mapping.json"

def load_keywords_mapping():
    """加载关键词映射表"""
    default_mapping = {
        "深夜,放松,冥想,安静": {
            "genres": ["Dark Ambient", "Space Ambient", "Drone", "Ambient"],
            "reason": "适合夜晚独处，营造宁静氛围"
        },
        "写代码,专注,工作,学习": {
            "genres": ["IDM", "Glitch", "Techno", "Ambient Techno"],
            "reason": "节奏清晰，不会过于打扰，有助于专注"
        },
        "运动,跑步,健身,有活力": {
            "genres": ["Drum and Bass", "Hardcore Punk", "Electro House"],
            "reason": "节奏快速，能量充沛"
        },
        "emo,悲伤,难过,抑郁": {
            "genres": ["Sadcore", "Slowcore", "Dream Pop", "Shoegaze"],
            "reason": "共鸣情感，提供情绪出口"
        },
        "治愈,温暖,阳光,开心": {
            "genres": ["Ambient Pop", "Chillwave", "Synthpop", "Indie Pop"],
            "reason": "轻松愉悦，提升心情"
        },
        "空灵,梦幻,飘渺": {
            "genres": ["Dream Pop", "Shoegaze", "Ethereal", "Space Ambient"],
            "reason": "音色朦胧，营造梦幻氛围"
        },
        "暗黑,压抑,恐怖": {
            "genres": ["Dark Ambient", "Industrial", "Black Metal", "Noise"],
            "reason": "强调阴暗、不和谐的氛围"
        },
        "电子,科技感,未来": {
            "genres": ["Techno", "IDM", "Electronica", "Ambient Techno"],
            "reason": "合成器为主，具有科技美学"
        },
        "复古,怀旧,80年代": {
            "genres": ["Synthwave", "Vaporwave", "Chillwave", "Italo Disco"],
            "reason": "复古未来主义，致敬 80-90 年代"
        }
    }

    try:
        with open(KEYWORDS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return default_mapping

def analyze_keywords(user_input):
    """分析用户输入，提取关键词"""
    user_input = user_input.lower()

    # 关键词匹配
    matched_mapping = None
    max_matches = 0

    mapping = load_keywords_mapping()

    for keywords, data in mapping.items():
        keyword_list = keywords.split(",")
        matches = sum(1 for kw in keyword_list if kw.strip() in user_input)

        if matches > max_matches:
            max_matches = matches
            matched_mapping = data

    return matched_mapping

def recommend_genres(user_input):
    """推荐风格（主接口）"""
    mapping = analyze_keywords(user_input)

    if not mapping:
        return {
            "error": "无法识别场景，请尝试描述具体场景或情绪",
            "suggestions": [
                "深夜、放松、冥想",
                "写代码、专注、学习",
                "运动、跑步、健身",
                "emo、悲伤、治愈"
            ]
        }

    return {
        "genres": mapping["genres"],
        "reason": mapping["reason"],
        "input": user_input
    }

def format_output(result):
    """格式化输出为 Markdown"""
    if "error" in result:
        output = f"❌ {result['error']}\n\n"
        output += "💡 **尝试以下描述:**\n"
        for s in result.get("suggestions", []):
            output += f"   - {s}\n"
        return output

    output = f"""🎯 **根据你的描述** "{result['input']}", 为你推荐:

📊 **推荐理由:** {result['reason']}

🎵 **推荐风格** ({len(result['genres'])} 个):

"""

    for i, genre in enumerate(result['genres'], 1):
        output += f"{i}. ⭐ **{genre}**\n"

    return output

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 recommend_genre.py '<user_input>'")
        sys.exit(1)

    user_input = sys.argv[1]
    result = recommend_genres(user_input)
    print(format_output(result))
