#!/usr/bin/env python3
"""
Music Genre Query Script
功能：精确查询音乐风格信息
"""

import json
import sys
from pathlib import Path

# 数据路径
REFERENCES_DIR = Path(__file__).parent.parent / "references"
INDEX_FILE = REFERENCES_DIR / "_index.json"
MAIN_DIR = REFERENCES_DIR / "main"
DETAILED_DIR = REFERENCES_DIR / "detailed"

def load_index():
    """加载主分类索引"""
    with open(INDEX_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)

def find_genre_in_index(genre_name):
    """在索引中查找风格"""
    index = load_index()
    genre_lower = genre_name.lower()

    # 在主分类中查找
    for genre in index.get("genres", []):
        if genre["name"].lower() == genre_lower:
            return {"type": "main", "name": genre["name"], "data": genre}

    # 在所有主分类的子分类中查找
    for genre in index.get("genres", []):
        main_file = MAIN_DIR / f"{genre['name'].lower().replace(' ', '-').replace('/', '-')}.json"
        if main_file.exists():
            with open(main_file, 'r', encoding='utf-8') as f:
                main_data = json.load(f)

            # 检查子分类
            for sub in main_data.get("sub_genres", []):
                if sub["name"].lower() == genre_lower:
                    return {"type": "sub", "name": sub["name"], "parent": genre["name"], "data": sub}

    # 在详细分类中查找（包括children）
    for detailed_file in DETAILED_DIR.glob("*.json"):
        with open(detailed_file, 'r', encoding='utf-8') as f:
            detailed_data = json.load(f)

        # 检查主风格
        if detailed_data.get("name", "").lower() == genre_lower:
            return {"type": "detailed", "name": detailed_data["name"], "parent": detailed_data.get("parent", ""), "data": detailed_data}

        # 检查children（孙分类）
        for child in detailed_data.get("children", []):
            if child["name"].lower() == genre_lower:
                return {"type": "child", "name": child["name"], "parent": detailed_data["name"], "data": child}

    return None

def query_genre(genre_name):
    """查询风格信息（主接口）"""
    # 1. 在索引中查找
    result = find_genre_in_index(genre_name)
    if not result:
        return {"error": f"未找到风格: {genre_name}"}

    # 2. 格式化输出
    data = result["data"]
    return {
        "name": result["name"],
        "type": result["type"],
        "description": data.get("description", "无描述"),
        "url": data.get("url", ""),
        "parent": result.get("parent", ""),
        "children_count": data.get("children_count", data.get("sub_genres_count", 0)),
        "sub_genres": [child["name"] for child in (data.get("children", data.get("sub_genres", [])))],
        "data_source": "RateYourMusic"
    }

def format_output(result):
    """格式化输出为 Markdown"""
    if "error" in result:
        return f"❌ {result['error']}"

    output = f"""## 🎵 {result['name']}

📝 **{result['description']}**

🔗 **详情链接:** {result['url']}

📂 **层级:** {result['parent']} > {result['name'] if result['parent'] else result['name']}
"""

    if result['sub_genres']:
        output += f"💡 **子分类** ({len(result['sub_genres'])} 个):\n"
        for sub in result['sub_genres'][:10]:  # 只显示前 10 个
            output += f"   - {sub}\n"
        if len(result['sub_genres']) > 10:
            output += f"   ... 还有 {len(result['sub_genres']) - 10} 个\n"

    return output

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 query_genre.py '<genre_name>'")
        sys.exit(1)

    genre_name = sys.argv[1]
    result = query_genre(genre_name)
    print(format_output(result))
