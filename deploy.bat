@echo off
echo 开始部署...

REM 1. 安装依赖
npm install

REM 2. 构建应用
npm run build

REM 3. 确保public目录被正确复制
echo 复制静态文件...
if exist ".next\standalone\public" (
    xcopy "public\*" ".next\standalone\public\" /E /Y
) else (
    mkdir ".next\standalone\public"
    xcopy "public\*" ".next\standalone\public\" /E /Y
)

REM 4. 启动应用
echo 启动应用...
npm start 