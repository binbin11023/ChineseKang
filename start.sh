#!/usr/bin/env bash
# 赣州火炕设计器 —— 启动脚本（Git Bash / Linux / macOS）
set -e
cd "$(dirname "$0")"

PORT="${1:-8765}"

# 首次运行：安装依赖并打包
if [ ! -f assets/app.js ]; then
  echo "首次运行，正在安装依赖并打包..."
  npm install --no-audit --no-fund
  node build.mjs
fi

node serve.mjs "$PORT"
