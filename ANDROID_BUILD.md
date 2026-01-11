# CHY-TV Android APK 打包指南

本指南将帮助您将 CHY-TV 手机版打包成 Android APK 文件。

## 环境要求

在开始之前，请确保您的开发环境满足以下要求：

- **Node.js**: 18.0 或更高版本
- **Java JDK**: JDK 17（必需）
- **Android Studio**: 最新的 Hedgehog 或 Iguana 版本
- **Android SDK Command-line Tools**
- **Gradle**: 8.2 或更高版本

## 安装依赖

首先，安装项目依赖：

```bash
# 安装 Node.js 依赖
pnpm install

# 全局安装 Capacitor CLI（可选）
npm install -g @capacitor/cli
```

## 初始化 Android 项目

### 方式一：使用现有配置（推荐）

如果您已经复制了 Android 项目文件，直接运行：

```bash
# 同步 Web 资源到 Android 项目
pnpm android:sync

# 或者在 Android Studio 中打开
pnpm android:open
```

### 方式二：从零初始化

如果您需要重新初始化 Android 项目：

```bash
# 1. 构建静态网站
pnpm build:static

# 2. 初始化 Capacitor（首次运行）
pnpm android:init

# 3. 添加 Android 平台
pnpm android:add

# 4. 同步资源
pnpm android:sync
```

## 构建 APK

### Debug 版本（测试用）

构建未签名的调试 APK：

```bash
# 在项目根目录运行
pnpm android:build

# 或者手动执行
cd android
./gradlew assembleDebug
```

生成的 APK 文件位于：
```
android/app/build/outputs/apk/debug/app-debug.apk
```

### Release 版本（发布用）

构建已签名的发布版 APK：

```bash
# 1. 首先生成签名密钥（仅需一次）
pnpm android:sign

# 或者手动生成
keytool -genkeypair -v -storetype PKCS12 -keyalg RSA \
  -keysize 2048 -validity 10000 \
  -keystore release.keystore \
  -alias chytv-key \
  -storepass chytv123 \
  -keypass chytv123

# 2. 构建 Release APK
pnpm android:build:release

# 或者手动执行
cd android
./gradlew assembleRelease
```

生成的 APK 文件位于：
```
android/app/build/outputs/apk/release/app-release.apk
```

## 在 Android Studio 中打开

您可以在 Android Studio 中打开 Android 项目进行进一步配置和构建：

```bash
# 打开 Android 项目
pnpm android:open

# 或者手动打开
open android/
```

## 常见问题

### 1. 编译错误：找不到 Java

确保已正确设置 JAVA_HOME 环境变量：

```bash
# macOS/Linux
export JAVA_HOME=$(/usr/libexec/java_home -v 17)

# Windows
set JAVA_HOME=C:\Program Files\Java\jdk-17
```

### 2. 编译错误：Android SDK 未找到

设置 ANDROID_HOME 环境变量：

```bash
# macOS/Linux
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools

# Windows
set ANDROID_HOME=C:\Users\%USERNAME%\AppData\Local\Android\Sdk
```

### 3. 权限被拒绝

给 gradlew 添加执行权限：

```bash
chmod +x android/gradlew
```

### 4. 构建速度慢

启用 Gradle 构建缓存：

```bash
cd android
./gradlew --build-cache
```

### 5. APK 安装失败

如果安装时提示 "INSTALL_PARSE_FAILED_NO_CERTIFICATES" 错误，说明 APK 未正确签名。请确保按照 Release 版本的构建步骤进行签名。

## 配置说明

### 修改应用信息

修改以下文件来更改应用信息：

- **应用名称**: `android/app/src/main/res/values/strings.xml`
- **应用图标**: `android/app/src/main/res/mipmap-*/`
- **主题颜色**: `android/app/src/main/res/values/colors.xml` 和 `themes.xml`

### 修改包名

如果需要修改包名（com.chytv.mobile），请修改以下文件：

1. `capacitor.config.ts` 中的 `appId`
2. `android/app/build.gradle` 中的 `applicationId`
3. `android/app/src/main/AndroidManifest.xml` 中的 `package` 属性
4. Java 源文件的 `package` 声明

## 功能特性

打包后的 Android 应用包含以下功能：

- ✅ 底部导航栏
- ✅ 视频播放支持
- ✅ 手势操作（快进/快退、亮度/音量调节）
- ✅ 收藏功能
- ✅ 观看历史
- ✅ 深色模式
- ✅ 推送通知（需要额外配置）
- ✅ 离线缓存
- ✅ 分享功能

## 性能优化

生成的 APK 大小可以通过以下方式优化：

1. **启用 ProGuard**: 在 release 构建中已默认启用
2. **图片优化**: 使用 WebP 格式
3. **代码分割**: 移除未使用的代码
4. **资源压缩**: 已启用 `shrinkResources`

## 发布到应用商店

### Google Play Store

1. 创建 Google Play 开发者账户
2. 生成签名密钥（使用正式的密钥库）
3. 准备应用截图和描述
4. 使用 Play Console 上传 APK

### 其他应用商店

- **华为应用市场**
- **小米应用商店**
- **OPPO 软件商店**
- **vivo 应用商店**

## 技术支持

如果您在打包过程中遇到问题，请：

1. 查看 [Capacitor 文档](https://capacitorjs.com/docs)
2. 查看 [Android 开发者文档](https://developer.android.com/docs)
3. 搜索已有的 [GitHub Issues](https://github.com/CHYbenzun666/chy-tv/issues)

## 许可证

本项目基于 MIT 许可证开源。

---

**注意**: 生成的 APK 仅供学习和个人使用，请勿用于商业用途。
