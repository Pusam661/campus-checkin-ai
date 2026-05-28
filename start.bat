@echo off
title 三亚学院美景打卡助手

echo 正在启动服务器...
start "服务器" /D "%~dp0" cmd /k "npm start"

timeout /t 3 /nobreak >nul

echo 正在启动公网隧道...
start "隧道" /D "%~dp0" cmd /k ".\cloudflared.exe tunnel --url http://localhost:3000"

echo 启动完成！
echo 本机访问: http://localhost:3000
echo 按任意键退出...
pause >nul