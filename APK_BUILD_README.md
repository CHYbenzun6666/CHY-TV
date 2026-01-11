# CHY-TV APK 构建输出目录说明

本项目支持将构建的 APK 文件输出到 `/APK` 目录，方便管理和分发。

## 目录结构

```
/APK/
├── debug/
│   ├── CHY-TV-v1.0.0-YYYYMMDD-debug.apk
│   └── build-info.txt
└── release/
    ├── CHY-TV-v1.0.0-YYYYMMDD-release.apk
    ├── build-info.txt
    └── release.keystore
```

## 快速开始

### Linux / macOS

```bash
# Debug 版本（未签名）
chmod +x build-apk-to-apk.sh
./build-apk-to-apk.sh

# Release 版本（已签名）
./build-apk-to-apk.sh release
```

### Windows

```cmd
:: Debug 版本（未签名）
build-apk-to-apk.bat

:: Release 版本（已签名）
build-apk-to-apk.bat release
```

## 构建输出

### Debug 版本

- **输出目录**: `/APK/debug/`
- **文件名**: `CHY-TV-v1.0.0-YYYYMMDD-debug.apk`
- **用途**: 测试和开发
- **签名**: 未签名
- **大小**: 约 10-20 MB

### Release 版本

- **输出目录**: `/APK/release/`
- **文件名**: `CHY-TV-v1.0.0-YYYYMMDD-release.apk`
- **用途**: 生产发布
- **签名**: 已签名（使用默认密钥）
- **大小**: 约 5-15 MB（已压缩）

## 构建信息文件

每次构建会自动生成 `build-info.txt` 文件，包含：

```txt
CHY-TV Android APK 构建信息
============================

构建时间: 2024-01-11 15:30:00
构建类型: release
APK 版本: 1.0.0
版本编号: 20240111

APK 文件: CHY-TV-v1.0.0-20240111-release.apk
APK 大小: 12.5 MB

环境信息:
- Node.js: v18.19.0
- Java: openjdk 17.0.8
- Gradle: 8.2

生成的 APK 文件:
-rw-r--r--  1 user  staff  13123456 Jan 11 15:30 CHY-TV-v1.0.0-20240111-release.apk
```

## 签名说明

### Debug 签名

- **用途**: 本地测试
- **安全性**: 不安全，仅限开发使用
- **有效期**: 永久

### Release 签名

- **用途**: 应用商店发布
- **安全性**: 正式签名
- **密钥库**: `release.keystore`
- **别名**: `chytv-key`
- **密码**: `chytv123`（开发用，请勿用于生产）

**重要提示**: 请妥善保管 `release.keystore` 文件，丢失后将无法更新已发布的应用。

## 自定义签名

如需使用自己的签名，请按以下步骤操作：

### 1. 生成签名密钥

```bash
cd android
keytool -genkeypair -v -storetype PKCS12 -keyalg RSA \
  -keysize 2048 -validity 10000 \
  -keystore your-release.keystore \
  -alias your-alias \
  -storepass your_store_password \
  -keypass your_key_password
```

### 2. 配置签名信息

创建 `android/key.properties` 文件：

```properties
storePassword=your_store_password
keyPassword=your_key_password
keyAlias=your-alias
storeFile=your-release.keystore
```

### 3. 更新构建配置

修改 `android/app/build.gradle` 的 `signingConfigs` 部分。

## 安装 APK

### 方法一：USB 传输

1. 将 APK 文件复制到手机存储
2. 使用文件管理器打开
3. 点击安装

### 方法二：ADB 安装

```bash
adb install /APK/release/CHY-TV-v1.0.0-20240111-release.apk
```

### 方法三：应用商店

将 APK 上传到 Google Play、华为应用市场等。

## 文件管理

### 查看所有 APK

```bash
# 查看 debug 版本
ls -lh /APK/debug/

# 查看 release 版本
ls -lh /APK/release/

# 查看所有版本
find /APK -name "*.apk" -exec ls -lh {} \;
```

### 清理旧版本

```bash
# 保留最新 5 个版本
cd /APK
ls -t */CHY-TV-*.apk | tail -n +6 | xargs rm -f

# 或删除整个目录
rm -rf /APK/debug/*
rm -rf /APK/release/*
```

## 常见问题

### 1. 构建失败

如果构建失败，请检查：

1. **Node.js 版本**: 需要 18.0 或更高版本
2. **Java 版本**: 需要 JDK 17
3. **Android SDK**: 需要安装并设置 `ANDROID_HOME`
4. **磁盘空间**: 需要至少 2GB 可用空间

### 2. APK 无法安装

1. **未签名 APK**: Debug 版本无法在部分设备上安装
2. **签名不匹配**: 重新安装需要先卸载旧版本
3. **未知来源**: 在设置中允许安装未知来源应用

### 3. 构建速度慢

1. 首次构建需要下载依赖（约 5-10 分钟）
2. 后续构建会快很多（约 1-2 分钟）
3. 可以使用 `gradlew --build-cache` 启用构建缓存

### 4. 权限问题

```bash
# 赋予脚本执行权限
chmod +x build-apk-to-apk.sh

# 赋予 Gradle 执行权限
chmod +x android/gradlew
```

## 性能优化

### 减小 APK 大小

1. **使用 ProGuard**: Release 版本已默认启用
2. **移除调试信息**: `minifyEnabled true`
3. **压缩资源**: `shrinkResources true`

### 加快构建速度

1. **启用 Gradle 缓存**: `org.gradle.caching=true`
2. **并行构建**: `org.gradle.parallel=true`
3. **增量编译**: 默认启用

## 版本命名规则

APK 文件名格式：`CHY-TV-v{版本号}-{日期}-{类型}.apk`

示例：
- `CHY-TV-v1.0.0-20240111-debug.apk`
- `CHY-TV-v1.0.0-20240111-release.apk`

## 技术支持

如有问题，请：

1. 查看构建日志中的错误信息
2. 检查环境配置是否正确
3. 在 GitHub 上提交 Issue

## 许可证

本项目基于 MIT 许可证开源。
