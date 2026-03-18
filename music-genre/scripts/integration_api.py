#!/usr/bin/env python3
"""
Integration API for Music Genre Finder
供其他 Skill 调用的标准接口
"""

import json
import sys
import argparse
from pathlib import Path

# 添加 scripts 目录到路径
sys.path.insert(0, str(Path(__file__).parent))

from query_genre import query_genre
from recommend_genre import recommend_genres

def main():
    parser = argparse.ArgumentParser(description="Music Genre Finder Integration API")
    parser.add_argument("--action", required=True, choices=["query", "recommend", "format-suno"])
    parser.add_argument("--input", help="Input: genre name or user description")
    parser.add_argument("--format", choices=["json", "text"], default="json", help="Output format")

    args = parser.parse_args()

    if args.action == "query":
        result = query_genre(args.input)

    elif args.action == "recommend":
        result = recommend_genres(args.input)

    elif args.action == "format-suno":
        # 为 Suno 生成优化的风格标签
        rec = recommend_genres(args.input)
        if "genres" in rec:
            # 构建专业的 Suno prompt
            genres_str = ", ".join(rec['genres'][:3])  # 最多 3 个风格
            result = {
                "suno_prompt": f"{genres_str}, high quality production",
                "genres": rec['genres'],
                "reason": rec['reason']
            }
        else:
            result = rec

    # 输出
    if args.format == "json":
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        if "name" in result:
            print(f"🎵 {result['name']}: {result.get('description', '')}")
        elif "genres" in result:
            print(f"🎵 推荐: {', '.join(result['genres'])}")

if __name__ == "__main__":
    main()
