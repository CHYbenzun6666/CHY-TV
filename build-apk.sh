#!/bin/bash

# CHY-TV Android APK 快速构建脚本
# 作者: CHY-TV Team
# 用法: ./build-apk.sh [debug|release]

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 开始构建 CHY-TV Android APK${NC}"
echo ""

# 检查参数
BUILD_TYPE=${1:-"debug"}
if [ "$BUILD_TYPE" != "debug" ] && [ "$BUILD_TYPE" != "release" ]; then
    echo -e "${YELLOW}⚠️  参数错误！用法: ./build-apk.sh [debug|release]${NC}"
    echo -e "${YELLOW}   默认使用 debug 模式${NC}"
    BUILD_TYPE="debug"
fi

echo -e "${YELLOW}📦 构建类型: $BUILD_TYPE${NC}"
echo ""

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
echo -e "${GREEN}✓ Java 版本: $(java --version)${NC}"

# 检查 Android SDK
echo -e "${GREEN}✓ 检查 Android SDK...${NC}"
if [ -z "$ANDROID_HOME" ]; then
    echo -e "${YELLOW}⚠️  ANDROID_HOME 环境变量未设置${NC}"
    echo -e "${YELLOW}   请确保已安装 Android SDK 并设置 ANDROID_HOME${NC}"
else
    echo -e "${GREEN}✓ Android SDK: $ANDROID_HOME${NC}"
fi

echo ""

# 步骤 1: 安装依赖
echo -e "${GREEN}📥 步骤 1/4: 安装 Node.js 依赖...${NC}"
pnpm install

# 步骤 2: 构建静态网站
echo -e "${GREEN}🔨 步骤 2/4: 构建静态网站...${NC}"
pnpm build:static

# 步骤 3: 同步到 Android
echo -e "${GREEN}📱 步骤 3/4: 同步到 Android 项目...${NC}"
pnpm android:sync

# 步骤 4: 构建 APK
echo -e "${GREEN}📦 步骤 4/4: 构建 $BUILD_TYPE APK...${NC}"
cd android

# 确保 gradlew 可执行
chmod +x gradlew 2>/dev/null || true

if [ "$BUILD_TYPE" = "release" ]; then
    # 检查签名文件
    if [ ! -f "release.keystore" ]; then
        echo -e "${YELLOW}⚠️  未找到签名文件，正在生成...${NC}"
        keytool -genkeypair -v -storetype PKCS12 -keyalg RSA \
            -keysize 2048 -validity 10000 \
            -keystore release.keystore \
            -alias chytv-key \
            -storepass chytv123 \
            -keypass chytv123
    fi
    ./gradlew assembleRelease
    OUTPUT_PATH="app/build/outputs/apk/release/app-release.apk"
else
    ./gradlew assembleDebug
    OUTPUT_PATH="app/build/outputs/apk/debug/app-debug.apk"
fi

cd ..

echo ""
echo -e "${GREEN}✅ 构建完成！${NC}"
echo ""

if [ -f "$OUTPUT_PATH" ]; then
    APK_SIZE=$(du -h "$OUTPUT_PATH" | cut -f1)
    echo -e "${GREEN}📱 APK 文件: $OUTPUT_PATH${NC}"
    echo -e "${GREEN}📦 APK 大小: $APK_SIZE${NC}"
    echo ""
    echo -e "${YELLOW}📝 下一步:${NC}"
    echo -e "   - 在 Android 设备上启用'未知来源'安装"
    echo -e "   - 传输 APK 文件到手机并安装"
    echo ""
    echo -e "${GREEN}🎉 祝您使用愉快！${NC}"
else
    echo -e "${RED}✗ 构建失败，APK 文件未生成${NC}"
    echo -e "${YELLOW}💡 提示: 请在 Android Studio 中打开项目查看详细错误${NC}"
    exit 1
fi
