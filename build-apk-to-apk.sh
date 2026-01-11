#!/bin/bash

# CHY-TV Android APK 构建脚本 - 输出到 /APK 目录
# 用法: ./build-apk-to-apk.sh [debug|release]

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# APK 输出目录
APK_DIR="/APK"
OUTPUT_DIR=""

echo -e "${BLUE}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║       CHY-TV Android APK 构建工具 (输出到 /APK)     ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════╝${NC}"
echo ""

# 检查参数
BUILD_TYPE=${1:-"debug"}
if [ "$BUILD_TYPE" != "debug" ] && [ "$BUILD_TYPE" != "release" ]; then
    echo -e "${YELLOW}⚠️  参数错误！用法: $0 [debug|release]${NC}"
    echo -e "${YELLOW}   默认使用 debug 模式${NC}"
    BUILD_TYPE="debug"
fi

# 设置版本号和构建时间
VERSION=$(date +"%Y%m%d")
BUILD_TIME=$(date +"%Y-%m-%d %H:%M:%S")

echo -e "${GREEN}📦 构建类型: $BUILD_TYPE${NC}"
echo -e "${GREEN}📅 版本号: $VERSION${NC}"
echo -e "${GREEN}⏰ 构建时间: $BUILD_TIME${NC}"
echo -e "${GREEN}📁 输出目录: $APK_DIR${NC}"
echo ""

# 检查并创建输出目录
echo -e "${GREEN}📁 检查输出目录...${NC}"
if [ ! -d "$APK_DIR" ]; then
    echo -e "${YELLOW}   创建目录: $APK_DIR${NC}"
    mkdir -p "$APK_DIR"
else
    echo -e "${GREEN}   目录已存在${NC}"
fi

# 检查 Node.js
echo -e "${GREEN}✓ 检查 Node.js...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js 未安装${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Node.js 版本: $(node --version)${NC}"

# 检查 Java
echo -e "${GREEN}✓ 检查 Java...${NC}"
if ! command -v java &> /dev/null; then
    echo -e "${RED}✗ Java 未安装${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Java 版本: $(java --version 2>&1 | head -1)${NC}"

# 检查 Gradle
echo -e "${GREEN}✓ 检查 Gradle...${NC}"
if [ -f "android/gradlew" ]; then
    echo -e "${GREEN}✓ Gradle 包装器已存在${NC}"
else
    echo -e "${YELLOW}⚠️  Gradle 包装器不存在，尝试生成...${NC}"
    cd android
    gradle wrapper --gradle-version=8.2
    cd ..
fi

# 检查 Android SDK
echo -e "${GREEN}✓ 检查 Android SDK...${NC}"
if [ -z "$ANDROID_HOME" ]; then
    if [ -d "$HOME/Android/Sdk" ]; then
        export ANDROID_HOME="$HOME/Android/Sdk"
        echo -e "${GREEN}✓ 使用默认 SDK: $ANDROID_HOME${NC}"
    else
        echo -e "${YELLOW}⚠️  ANDROID_HOME 未设置${NC}"
    fi
else
    echo -e "${GREEN}✓ Android SDK: $ANDROID_HOME${NC}"
fi

echo ""

# 步骤 1: 安装依赖
echo -e "${GREEN}📥 步骤 1/5: 安装 Node.js 依赖...${NC}"
pnpm install

# 步骤 2: 构建静态网站
echo -e "${GREEN}🔨 步骤 2/5: 构建静态网站...${NC}"
pnpm build:static

# 步骤 3: 同步到 Android
echo -e "${GREEN}📱 步骤 3/5: 同步到 Android 项目...${NC}"
pnpm android:sync

# 步骤 4: 配置输出路径
echo -e "${GREEN}📁 步骤 4/5: 配置输出路径...${NC}"

# 修改 build.gradle 输出路径
if [ "$BUILD_TYPE" = "release" ]; then
    # 检查签名文件
    if [ ! -f "android/release.keystore" ]; then
        echo -e "${YELLOW}⚠️  未找到签名文件，正在生成...${NC}"
        cd android
        keytool -genkeypair -v -storetype PKCS12 -keyalg RSA \
            -keysize 2048 -validity 10000 \
            -keystore release.keystore \
            -alias chytv-key \
            -storepass chytv123 \
            -keypass chytv123
        cd ..
    fi
    
    # 创建 release 签名配置
    cat > android/key.properties << EOF
storePassword=chytv123
keyPassword=chytv123
keyAlias=chytv-key
storeFile=release.keystore
EOF
    
    OUTPUT_DIR="$APK_DIR/release"
else
    OUTPUT_DIR="$APK_DIR/debug"
fi

# 创建输出目录
mkdir -p "$OUTPUT_DIR"

# 步骤 5: 构建 APK
echo -e "${GREEN}📦 步骤 5/5: 构建 $BUILD_TYPE APK...${NC}"
cd android

# 确保 gradlew 可执行
chmod +x gradlew 2>/dev/null || true

# 执行构建
if [ "$BUILD_TYPE" = "release" ]; then
    echo -e "${GREEN}   构建 Release 版本（已签名）...${NC}"
    ./gradlew assembleRelease
    APK_SOURCE="app/build/outputs/apk/release/app-release.apk"
else
    echo -e "${GREEN}   构建 Debug 版本（未签名）...${NC}"
    ./gradlew assembleDebug
    APK_SOURCE="app/build/outputs/apk/debug/app-debug.apk"
fi

cd ..

echo ""
echo -e "${GREEN}✅ 构建完成！${NC}"
echo ""

# 复制 APK 到目标目录
if [ -f "$APK_SOURCE" ]; then
    # 生成文件名
    if [ "$BUILD_TYPE" = "release" ]; then
        APK_NAME="CHY-TV-v1.0.0-$VERSION-release.apk"
    else
        APK_NAME="CHY-TV-v1.0.0-$VERSION-debug.apk"
    fi
    
    APK_DEST="$OUTPUT_DIR/$APK_NAME"
    
    # 复制并重命名
    cp "$APK_SOURCE" "$APK_DEST"
    
    # 获取文件大小
    APK_SIZE=$(du -h "$APK_DEST" | cut -f1)
    APK_BYTES=$(stat -f%z "$APK_DEST" 2>/dev/null || stat -c%s "$APK_DEST" 2>/dev/null || echo "0")
    
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}  📱 APK 文件已生成！${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo -e "${BLUE}  📍 输出路径: $APK_DEST${NC}"
    echo -e "${BLUE}  📦 APK 大小: $APK_SIZE${NC}"
    echo -e "${BLUE}  📝 文件名: $APK_NAME${NC}"
    echo -e "${BLUE}  🔧 构建类型: $BUILD_TYPE${NC}"
    echo ""
    
    # 创建构建信息文件
    BUILD_INFO="$OUTPUT_DIR/build-info.txt"
    cat > "$BUILD_INFO" << EOF
CHY-TV Android APK 构建信息
============================

构建时间: $BUILD_TIME
构建类型: $BUILD_TYPE
APK 版本: 1.0.0
版本编号: $VERSION

APK 文件: $APK_NAME
APK 大小: $APK_SIZE ($APK_BYTES bytes)

源文件: $APK_SOURCE
输出目录: $OUTPUT_DIR

环境信息:
- Node.js: $(node --version)
- Java: $(java --version 2>&1 | head -1)
- Gradle: $(cd android && ./gradlew --version 2>/dev/null | grep "Gradle" | head -1 || echo "Unknown")

生成的 APK 文件:
EOF
    
    ls -lh "$OUTPUT_DIR"/*.apk >> "$BUILD_INFO" 2>/dev/null || true
    
    echo -e "${GREEN}  📄 构建信息: $BUILD_INFO${NC}"
    echo ""
    echo -e "${YELLOW}📝 安装说明:${NC}"
    echo -e "${NC}   1. 将 Android 设备连接到电脑${NC}"
    echo -e "${NC}   2. 传输 APK 文件到手机${NC}"
    echo -e "${NC}   3. 在手机上打开文件管理器${NC}"
    echo -e "${NC}   4. 点击 APK 文件进行安装${NC}"
    echo -e "${NC}   5. 如果提示\"未知来源\"，请在设置中允许${NC}"
    echo ""
    echo -e "${YELLOW}💡 提示:${NC}"
    echo -e "${NC}   - Debug 版本适合测试使用${NC}"
    echo -e "${NC}   - Release 版本已签名，可直接安装${NC}"
    echo -e "${NC}   - 建议在 Release 版本中使用正式签名${NC}"
    echo ""
    echo -e "${GREEN}🎉 祝您使用愉快！${NC}"
    echo ""
    
    # 列出输出目录中的所有文件
    echo -e "${BLUE}📁 $OUTPUT_DIR 目录内容:${NC}"
    ls -lh "$OUTPUT_DIR"
else
    echo -e "${RED}✗ 构建失败，APK 文件未生成${NC}"
    echo -e "${YELLOW}💡 提示: 请检查以下内容:${NC}"
    echo -e "${NC}   1. 确保 Android SDK 已正确安装${NC}"
    echo -e "${NC}   2. 确保 Java JDK 17 已配置${NC}"
    echo -e "${NC}   3. 查看上方错误信息${NC}"
    echo -e "${NC}   4. 在 Android Studio 中打开项目查看详细错误${NC}"
    exit 1
fi
