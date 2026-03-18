#!/bin/bash
TEMP_DIR="/usr/lib/node_modules/clawdbot/skills/suno-music/temp"
SENT_FILE="/tmp/suno_sent_files.txt"

# 创建已发送文件列表
touch "$SENT_FILE"

echo "🔍 监控新文件..."

while true; do
  # 查找未发送的 mp3 文件
  for file in "$TEMP_DIR"/*.mp3; do
    if [ -f "$file" ]; then
      filename=$(basename "$file")
      
      # 检查是否已发送
      if ! grep -qx "$filename" "$SENT_FILE" 2>/dev/null; then
        echo "📤 发现新文件: $filename"
        
        # 获取文件信息
        size=$(du -h "$file" | cut -f1)
        mtime=$(stat -c %y "$file" | cut -d'.' -f1)
        
        echo "   大小: $size"
        echo "   时间: $mtime"
        echo "   等待发送命令..."
        
        # 标记为已发送（实际发送需要通过 message tool）
        echo "$filename" >> "$SENT_FILE"
      fi
    fi
  done
  
  sleep 5
done
