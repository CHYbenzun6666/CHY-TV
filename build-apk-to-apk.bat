@echo off
chcp 65001 >nul
title CHY-TV Android APK 构建工具 - 输出到 /APK
color 0A

echo.
echo ╔════════════════════════════════════════════════════╗
echo ║    CHY-TV Android APK 构建工具 (输出到 /APK 目录)   ║
echo ╚════════════════════════════════════════════════════╝
echo.

REM 设置变量
set APK_DIR=/APK
set BUILD_TIME=%date% %time%
set VERSION=%date:~0,4%%date:~5,2%%date:~8,2%

REM 检查参数
set BUILD_TYPE=%1
if "%BUILD_TYPE%"=="" set BUILD_TYPE=debug
if not "%BUILD_TYPE%"=="debug" if not "%BUILD_TYPE%"=="release" (
    echo ⚠️  参数错误！用法: build-apk-to-apk.bat [debug^|release]
    echo    默认使用 debug 模式
    set BUILD_TYPE=debug
)

echo 📦 构建类型: %BUILD_TYPE%
echo 📅 版本号: %VERSION%
echo 📁 输出目录: %APK_DIR%
echo.

REM 创建输出目录
echo 📁 检查输出目录...
if not exist "%APK_DIR%" (
    echo    创建目录: %APK_DIR%
    mkdir "%APK_DIR%" 2>nul
) else (
    echo    目录已存在
)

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
for /f "tokens=*" %%i in ('java --version 2^>^&1') do set JAVA_VERSION=%%i & goto java_check_done
:java_check_done
echo ✓ Java 版本: %JAVA_VERSION%

REM 检查 Android SDK
echo ✓ 检查 Android SDK...
if "%ANDROID_HOME%"=="" (
    echo ⚠️  ANDROID_HOME 环境变量未设置
    echo    请确保已安装 Android SDK 并设置 ANDROID_HOME
) else (
    echo ✓ Android SDK: %ANDROID_HOME%
)

echo.

REM 设置输出目录
if "%BUILD_TYPE%"=="release" (
    set OUTPUT_DIR=%APK_DIR%\release
    set APK_NAME=CHY-TV-v1.0.0-%VERSION%-release.apk
) else (
    set OUTPUT_DIR=%APK_DIR%\debug
    set APK_NAME=CHY-TV-v1.0.0-%VERSION%-debug.apk
)

mkdir "%OUTPUT_DIR%" 2>nul

REM 步骤 1: 安装依赖
echo 📥 步骤 1/5: 安装 Node.js 依赖...
call pnpm install
if errorlevel 1 (
    echo ✗ 安装依赖失败
    exit /b 1
)

REM 步骤 2: 构建静态网站
echo 🔨 步骤 2/5: 构建静态网站...
call pnpm build:static
if errorlevel 1 (
    echo ✗ 构建静态网站失败
    exit /b 1
)

REM 步骤 3: 同步到 Android
echo 📱 步骤 3/5: 同步到 Android 项目...
call pnpm android:sync
if errorlevel 1 (
    echo ✗ 同步到 Android 项目失败
    exit /b 1
)

REM 步骤 4: 配置签名（Release 版本）
if "%BUILD_TYPE%"=="release" (
    echo 📁 步骤 4/5: 配置签名...
    if not exist "android\release.keystore" (
        echo ⚠️  未找到签名文件，正在生成...
        cd android
        keytool -genkeypair -v -storetype PKCS12 -keyalg RSA -keysize 2048 -validity 10000 -keystore release.keystore -alias chytv-key -storepass chytv123 -keypass chytv123
        cd ..
    )
) else (
    echo 📁 步骤 4/5: 配置输出路径...
)

REM 步骤 5: 构建 APK
echo 📦 步骤 5/5: 构建 %BUILD_TYPE% APK...
cd android

if "%BUILD_TYPE%"=="release" (
    echo    构建 Release 版本（已签名）...
    call gradlew assembleRelease
    set APK_SOURCE=app\build\outputs\apk\release\app-release.apk
) else (
    echo    构建 Debug 版本（未签名）...
    call gradlew assembleDebug
    set APK_SOURCE=app\build\outputs\apk\debug\app-debug.apk
)

cd ..

echo.
if exist "%APK_SOURCE%" (
    echo ✅ 构建完成！
    echo.
    echo ════════════════════════════════════════════════════
    echo   📱 APK 文件已生成！
    echo ════════════════════════════════════════════════════
    echo.
    echo   📍 输出路径: %OUTPUT_DIR%\%APK_NAME%
    echo   📦 APK 大小: 
    for %%I in ("%APK_SOURCE%") do echo   📦 文件大小: %%~zI bytes
    echo   📝 文件名: %APK_NAME%
    echo   🔧 构建类型: %BUILD_TYPE%
    echo.
    echo 📝 安装说明:
    echo    1. 将 Android 设备连接到电脑
    echo    2. 传输 APK 文件到手机
    echo    3. 在手机上打开文件管理器
    echo    4. 点击 APK 文件进行安装
    echo    5. 如果提示"未知来源"，请在设置中允许
    echo.
    echo 💡 提示:
    echo    - Debug 版本适合测试使用
    echo    - Release 版本已签名，可直接安装
    echo    - 建议在 Release 版本中使用正式签名
    echo.
    echo 🎉 祝您使用愉快！
    echo.
    
    REM 复制 APK 到目标目录
    copy "%APK_SOURCE%" "%OUTPUT_DIR%\%APK_NAME%" >nul
    
    REM 列出目录内容
    echo 📁 %OUTPUT_DIR% 目录内容:
    dir "%OUTPUT_DIR%\*.apk" 2>nul
) else (
    echo ✗ 构建失败，APK 文件未生成
    echo 💡 提示: 请检查以下内容:
    echo    1. 确保 Android SDK 已正确安装
    echo    2. 确保 Java JDK 17 已配置
    echo    3. 查看上方错误信息
    echo    4. 在 Android Studio 中打开项目查看详细错误
    exit /b 1
)

pause
