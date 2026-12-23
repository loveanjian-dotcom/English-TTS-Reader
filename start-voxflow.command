#!/bin/bash
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "[Error] Node.js not found. Please install Node.js LTS from https://nodejs.org/"
  read -n 1 -s -r -p "Press any key to exit..."
  exit 1
fi

if ! curl -s -o /dev/null "http://localhost:3456"; then
  if [ ! -d "node_modules" ]; then
    echo "First run: installing dependencies, please wait..."
    npm install
  fi
  echo "Starting VoxFlow server..."
  nohup node server.mjs >/tmp/voxflow.log 2>&1 &
  sleep 2
fi

echo "Opening VoxFlow in your browser: http://localhost:3456"
open "http://localhost:3456"
