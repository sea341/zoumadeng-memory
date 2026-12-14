@echo off
chcp 65001 >nul
title 千里走马灯 · 3D 琉璃宫灯记忆盒
cd /d "%~dp0"
echo 正在启动本地服务，请稍候...
start "" "http://localhost:3088"
node server.js
pause
