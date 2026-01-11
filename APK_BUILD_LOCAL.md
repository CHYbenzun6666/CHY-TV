# Android APK 构建环境准备与执行指南

由于当前云端环境缺少 Java 和 Android SDK，无法直接在此环境中构建 APK。以下提供两种解决方案：

## 方案一：使用 GitHub Actions 自动构建（推荐）

### 步骤 1：推送代码到 GitHub

```bash
# 初始化 Git 仓库（如果尚未初始化）
git init
git add .
git commit -m "Add mobile app and Android build configuration"

# 创建 GitHub 仓库（需要在 GitHub 网站上创建）
git remote add origin https://github.com/你的用户名/chy-tv.git
git push -u origin main
```

### 步骤 2：配置密钥（Release 版本需要）

1. 打开 GitHub 仓库页面
2. 进入 **Settings** → **Secrets and variables** → **Actions**
3. 添加以下 Secret：

| Secret 名称 | 值 | 说明 |
|-------------|-----|------|
| `KEY_STORE_PASSWORD` | `chytv123` | 密钥库密码 |
| `KEY_PASSWORD` | `chytv123` | 密钥密码 |

### 步骤 3：触发构建

1. 打开 GitHub 仓库的 **Actions** 页面
2. 选择 **Build Android APK** 工作流
3. 点击 **Run workflow**
4. 选择构建类型（debug 或 release）
5. 点击 **Run workflow**

### 步骤 4：下载 APK

构建完成后：
1. 进入 **Actions** 页面
2. 点击最新的构建任务
3. 在 **Artifacts** 部分下载 APK 文件

## 方案二：本地环境构建

### 环境要求

在本地计算机上需要安装以下软件：

1. **Node.js 18+** - [下载地址](https://nodejs.org/)
2. **Java JDK 17** - [下载地址](https://adoptium.net/)
3. **Android Studio** - [下载地址](https://developer.android.com/studio)
4. **Android SDK** - 通过 Android Studio 安装

### 安装步骤

#### 1. 安装 Node.js

```bash
# macOS (使用 Homebrew)
brew install node@20

# Windows
# 下载并安装 Node.js 20 LTS

# Linux (Ubuntu/Debian)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

#### 2. 安装 Java JDK 17

```bash
# macOS (使用 Homebrew)
brew install openjdk@17
echo 'export PATH="/opt/homebrew/opt/openjdk@17/bin:$PATH"' >> ~/.zshrc

# Windows
# 下载并安装 Eclipse Temurin 17 JDK

# Linux (Ubuntu/Debian)
sudo apt-get install -y openjdk-17-jdk

# 验证安装
java -version
```

#### 3. 安装 Android Studio

1. 下载 [Android Studio](https://developer.android.com/studio)
2. 安装并启动
3. 打开 **SDK Manager**（Tools → SDK Manager）
4. 安装以下组件：
   - Android SDK Platform 34
   - Build-Tools 34.0.0
   - Android Emulator

#### 4. 配置环境变量

```bash
# 添加到 ~/.bashrc 或 ~/.zshrc

# Java
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
export PATH=$JAVA_HOME/bin:$PATH

# Android SDK
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools
```

### 构建 APK

#### 1. 克隆项目

```bash
git clone https://gitee.com/CHYbenzun666/chy-tv.git
cd chy-tv
```

#### 2. 安装依赖

```bash
# 使用 pnpm（推荐）
pnpm install

# 或使用 npm
npm install
```

#### 3. 构建 Debug APK

```bash
# 方式一：使用构建脚本
chmod +x build-apk-to-apk.sh
./build-apk-to-apk.sh

# 方式二：手动执行
pnpm build:static
pnpm android:sync
cd android
chmod +x gradlew
./gradlew assembleDebug
```

#### 4. 构建 Release APK

```bash
# 生成签名密钥
cd android
keytool -genkeypair -v -storetype PKCS12 -keyalg RSA \
  -keysize 2048 -validity 10000 \
  -keystore release.keystore \
  -alias chytv-key \
  -storepass your_password \
  -keypass your_password \
  -dname "CN=CHY-TV, OU=Development, O=CHY-TV"

# 构建 Release APK
cd android
./gradlew assembleRelease
```

### 输出位置

构建完成后，APK 文件位于：

- **Debug**: `android/app/build/outputs/apk/debug/app-debug.apk`
- **Release**: `android/app/build/outputs/apk/release/app-release.apk`

如果使用构建脚本，APK 还会复制到：

- **Debug**: `/APK/debug/CHY-TV-v1.0.0-YYYYMMDD-debug.apk`
- **Release**: `/APK/release/CHY-TV-v1.0.0-YYYYMMDD-release.apk`

## 方案三：使用 Docker 构建

如果安装了 Docker，也可以在 Docker 容器中构建：

```dockerfile
FROM node:20-bullseye

# 安装 Java
RUN apt-get update && apt-get install -y \
    openjdk-17-jdk \
    wget \
    unzip

# 安装 Android SDK
RUN wget -q https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip \
    -O /tmp/cmdline-tools.zip && \
    unzip -q /tmp/cmdline-tools.zip -d /opt/android-sdk && \
    mkdir -p /opt/android-sdk/cmdline-tools/latest && \
    mv /opt/android-sdk/cmdline-tools/* /opt/android-sdk/cmdline-tools/latest/ 2>/dev/null || true

ENV ANDROID_HOME=/opt/android-sdk
ENV PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools

# 构建
WORKDIR /app
COPY . .
RUN npm install -g pnpm
RUN pnpm install
RUN pnpm build:static
RUN pnpm android:sync
RUN cd android && ./gradlew assembleDebug

CMD ["cp", "android/app/build/outputs/apk/debug/app-debug.apk", "/output/"]
```

## 常见问题

### Q1: 构建时内存不足

```bash
# 增加 Gradle 内存
echo "org.gradle.jvmargs=-Xmx4096m" >> android/gradle.properties
```

### Q2: 下载依赖超时

```bash
# 使用国内镜像
pnpm config set registry https://registry.npmmirror.com
```

### Q3: Android SDK 找不到

```bash
# 手动设置
export ANDROID_HOME=$HOME/Android/Sdk
export ANDROID_SDK_ROOT=$ANDROID_HOME
```

### Q4: 密钥生成失败

确保使用正确的参数：

```bash
keytool -genkeypair \
  -v \
  -storetype PKCS12 \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -keystore release.keystore \
  -alias chytv-key \
  -storepass password123 \
  -keypass password123
```

## 安装 APK 到手机

### 方法一：USB 传输

1. 将 APK 文件复制到手机存储
2. 使用文件管理器打开
3. 点击安装

### 方法二：ADB 安装

```bash
adb install app-debug.apk
```

### 方法三：应用商店发布

将 APK 上传到：
- Google Play Console
- 华为应用市场
- 小米应用商店
- OPPO 软件商店
- vivo 应用商店

## 技术支持

如有问题，请：
1. 查看构建日志中的错误信息
2. 检查环境配置是否正确
3. 在 GitHub 上提交 Issue

## 许可证

本项目基于 MIT 许可证开源。
