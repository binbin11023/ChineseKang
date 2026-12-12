#!/usr/bin/env bash
# 赣州火炕设计器 —— 启动脚本（Git Bash / Linux / macOS）
set -e
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "请先安装 Node.js 18 或更高版本。" >&2
  exit 1
fi

# 首次运行：安装依赖并打包
if [ ! -f assets/app.js ]; then
  echo "首次运行，正在安装依赖并打包..."
  npm install --no-audit --no-fund
  node build.mjs
fi

exec node serve.mjs "${1:-}"
