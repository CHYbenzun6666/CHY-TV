@echo off
chcp 65001 >nul
title CHY-TV Android APK 构建工具
color 0A

echo.
echo ╔════════════════════════════════════════════════════╗
echo ║          CHY-TV Android APK 快速构建工具            ║
echo ╚════════════════════════════════════════════════════╝
echo.

REM 检查参数
set BUILD_TYPE=%1
if "%BUILD_TYPE%"=="" set BUILD_TYPE=debug
if not "%BUILD_TYPE%"=="debug" if not "%BUILD_TYPE%"=="release" (
    echo ⚠️  参数错误！用法: build-apk.bat [debug^|release]
    echo    默认使用 debug 模式
    set BUILD_TYPE=debug
)

echo 📦 构建类型: %BUILD_TYPE%
echo.

REM 检查 Node.js
echo ✓ 检查 Node.js...
where node >nul 2>nul
if errorlevel 1 (
    echo ✗ Node.js 未安装
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do echo ✓ Node.js 版本: %%i

REM 检查 Java
echo ✓ 检查 Java...
where java >nul 2>nul
if errorlevel 1 (
    echo ✗ Java 未安装
    exit /b 1
)
for /f "tokens=*" %%i in ('java --version') do echo ✓ Java 版本: %%i

REM 检查 Android SDK
echo ✓ 检查 Android SDK...
if "%ANDROID_HOME%"=="" (
    echo ⚠️  ANDROID_HOME 环境变量未设置
    echo    请确保已安装 Android SDK 并设置 ANDROID_HOME
) else (
    echo ✓ Android SDK: %ANDROID_HOME%
)

echo.

REM 步骤 1: 安装依赖
echo 📥 步骤 1/4: 安装 Node.js 依赖...
call pnpm install
if errorlevel 1 (
    echo ✗ 安装依赖失败
    exit /b 1
)

REM 步骤 2: 构建静态网站
echo 🔨 步骤 2/4: 构建静态网站...
call pnpm build:static
if errorlevel 1 (
    echo ✗ 构建静态网站失败
    exit /b 1
)

REM 步骤 3: 同步到 Android
echo 📱 步骤 3/4: 同步到 Android 项目...
call pnpm android:sync
if errorlevel 1 (
    echo ✗ 同步到 Android 项目失败
    exit /b 1
)

REM 步骤 4: 构建 APK
echo 📦 步骤 4/4: 构建 %BUILD_TYPE% APK...
cd android

if "%BUILD_TYPE%"=="release" (
    REM 检查签名文件
    if not exist "release.keystore" (
        echo ⚠️  未找到签名文件，正在生成...
        keytool -genkeypair -v -storetype PKCS12 -keyalg RSA -keysize 2048 -validity 10000 -keystore release.keystore -alias chytv-key -storepass chytv123 -keypass chytv123
    )
    call gradlew assembleRelease
    set OUTPUT_PATH=app\build\outputs\apk\release\app-release.apk
) else (
    call gradlew assembleDebug
    set OUTPUT_PATH=app\build\outputs\apk\debug\app-debug.apk
)

cd ..

echo.
if exist "%OUTPUT_PATH%" (
    for %%I in ("%OUTPUT_PATH%") do set APK_SIZE=%%~zI
    set /A APK_SIZE_MB=APK_SIZE/1048576
    echo ✅ 构建完成！
    echo.
    echo 📱 APK 文件: %OUTPUT_PATH%
    echo 📦 APK 大小: %APK_SIZE_MB% MB
    echo.
    echo 📝 下一步:
    echo    - 在 Android 设备上启用'未知来源'安装
    echo    - 传输 APK 文件到手机并安装
    echo.
    echo 🎉 祝您使用愉快！
) else (
    echo ✗ 构建失败，APK 文件未生成
    echo 💡 提示: 请在 Android Studio 中打开项目查看详细错误
    exit /b 1
)

pause
