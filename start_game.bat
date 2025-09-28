@echo off
echo 启动二合游戏...
echo.
echo 正在启动本地服务器...
echo 游戏将在浏览器中打开: http://localhost:8000
echo.
echo 按 Ctrl+C 停止服务器
echo.

REM 尝试使用Python启动服务器
python -m http.server 8000 2>nul
if errorlevel 1 (
    echo Python未找到，尝试使用Python3...
    python3 -m http.server 8000 2>nul
    if errorlevel 1 (
        echo Python未找到，尝试使用Node.js...
        npx http-server -p 8000 2>nul
        if errorlevel 1 (
            echo 未找到可用的服务器工具
            echo 正在直接打开游戏文件...
            start index.html
            echo 游戏已在默认浏览器中打开！
            pause
            exit /b 0
        )
    )
)

pause
