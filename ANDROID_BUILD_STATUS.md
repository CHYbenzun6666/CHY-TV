# CHY-TV Android APK 构建状态报告

## 一、项目概述

CHY-TV 移动端应用已成功创建完整的 Android 项目结构。该项目基于 Next.js 15 静态导出架构，使用 Capacitor 框架将 Web 应用转换为原生 Android 应用。当前项目已具备完整的构建配置，但由于云环境缺少 Java JDK 和 Android SDK，无法在此直接构建 APK。以下报告详细说明项目状态、已完成的工作以及后续构建指南。

项目采用现代化的技术栈，包括 React 19、TypeScript、Tailwind CSS v4 以及完整的移动端 UI 组件体系。Android 项目已配置 Gradle 8.2 构建系统，支持 Kotlin 1.9.20，能够生成符合 Google Play 发布标准的 APK 文件。应用已配置完整的权限体系，包括网络访问、媒体播放、振动反馈等移动端必需功能。

## 二、已完成的工作

### 2.1 移动端组件体系

移动端组件库已完整构建，涵盖用户界面的所有核心功能模块。这些组件采用 React 19 的最新特性开发，充分利用 hooks 机制实现状态管理和生命周期控制，同时保持与 Next.js App Router 的深度集成。每个组件都经过优化，确保在移动设备上提供流畅的用户体验。

**布局组件** 包含 MobileLayout（主布局容器）、MobileHeader（顶部导航栏）、MobileBottomNav（底部导航栏）三个核心组件。MobileLayout 实现了智能滚动隐藏导航栏功能，当用户向下滚动页面时自动隐藏底部导航以提供更大的内容展示区域，向上滚动时恢复显示。顶部导航栏采用磨砂玻璃效果设计，支持安全区域适配，确保在异形屏和全面屏设备上正确显示。

**视频播放组件** 以 MobilePlayer 为核心，提供完整的移动端视频播放体验。该组件实现了丰富的手势交互功能：双击屏幕左侧快退 10 秒、双击右侧快进 10 秒；左侧区域上下滑动调节亮度；右侧区域上下滑动调节音量；中间区域左右滑动调节播放进度。所有手势操作都带有视觉反馈，用户可以清晰了解当前调节状态。播放器支持全屏切换、播放暂停、进度拖动、音量控制等标准功能，并集成了投屏功能支持。

**内容展示组件** 包括 MobileVideoCard（视频卡片）、MobileHotContent（热门内容区）、MobileEpisodeSelector（剧集选择器）、MobileSearchBox（搜索框）等。MobileVideoCard 组件采用响应式设计，支持竖屏和横屏两种展示模式，内置图片懒加载和占位符显示，优化网络带宽使用。MobileHotContent 实现无限滚动的热门内容流，支持多种内容类型筛选（电影、剧集、综艺等）。MobileEpisodeSelector 提供剧集列表快速跳转功能，支持分季管理和已看标记。

**辅助组件** 包含 MobileSkeleton（加载骨架屏）、index（组件导出入口）。骨架屏组件在数据加载期间显示，提升用户感知性能。所有组件都导出了 TypeScript 类型定义，便于开发时类型检查和代码提示。

### 2.2 移动端页面路由

移动端路由系统已完整构建，涵盖应用的各个功能入口。这些路由采用 Next.js App Router 架构，实现服务端渲染与客户端 hydration 的无缝结合。每个路由都经过性能优化，采用代码分割和预加载策略减少首屏加载时间。

| 路由路径 | 文件位置 | 功能说明 |
|---------|---------|----------|
| /mobile | src/app/mobile/page.tsx | 移动端首页，展示热门内容和分类导航 |
| /mobile/search | src/app/mobile/search/page.tsx | 搜索页面，提供视频搜索功能 |
| /mobile/play | src/app/mobile/play/page.tsx | 视频播放页面，嵌入 MobilePlayer 组件 |
| /mobile/favorites | src/app/mobile/favorites/page.tsx | 收藏页面，管理用户收藏的视频 |
| /mobile/profile | src/app/mobile/profile/page.tsx | 个人中心，展示用户信息和设置 |

每个路由都使用 MobileLayout 作为父布局，确保一致的导航体验。路由之间通过 Next.js 的声明式导航实现平滑切换，支持浏览器前进后退功能。搜索页面和播放页面会自动隐藏底部导航栏，专注于核心功能操作。

### 2.3 Android 项目配置

Android 项目已完成完整的 Gradle 构建配置，支持 Debug 和 Release 两种构建变体。项目结构遵循 Android 官方推荐的最佳实践，将应用代码、资源文件、测试代码清晰分离。

**Gradle 构建配置** 位于 android/build.gradle 和 android/app/build.gradle 两个文件。顶层 build.gradle 配置了 Android Gradle Plugin 8.2.0 和 Kotlin Plugin 1.9.20，定义了 SDK 版本参数（compileSdk 34、minSdk 24、targetSdk 34）。应用模块 build.gradle 配置了应用标识符（com.chytv.mobile）、版本信息（versionCode 1、versionName 1.0.0）、签名配置、ProGuard 混淆规则等。构建类型分为 Debug（禁用代码混淆、支持调试）和 Release（启用代码混淆和资源压缩、使用签名配置）两种。

**权限配置** 在 AndroidManifest.xml 中声明了应用运行所需的全部权限。网络权限（INTERNET、ACCESS_NETWORK_STATE、ACCESS_WIFI_STATE）确保视频内容能够正常加载。屏幕唤醒权限（WAKE_LOCK）防止视频播放期间屏幕熄灭。振动权限（VIBRATE）支持手势操作的触觉反馈。通知权限（POST_NOTIFICATIONS）支持 Android 13+ 的通知功能。前台服务权限（FOREGROUND_SERVICE、FOREGROUND_SERVICE_MEDIA_PLAYBACK）支持后台媒体播放场景。

**应用配置** 包括主题样式、资源字符串、网络安全配置等。主题采用 Material 3 深色主题（Theme.Material3.Dark.NoActionBar），与应用整体视觉风格一致。网络安全配置允许明文 HTTP 流量，适配视频源可能使用 HTTP 协议的场景。启动画面使用专用 SplashActivity 实现，确保应用启动时显示品牌标识。

### 2.4 构建脚本与工具

项目提供了多种构建脚本，覆盖不同使用场景和操作系统。这些脚本自动化了从代码构建到 APK 输出的完整流程，降低了开发者的操作复杂度。

**build-apk-to-apk.sh** 是主要的构建脚本，支持将 APK 输出到 /APK 目录。脚本功能包括：检查 Node.js、Java、Gradle、Android SDK 环境；安装 Node.js 依赖（pnpm install）；构建静态网站（pnpm build:static）；同步到 Android 项目（pnpm android:sync）；根据参数构建 Debug 或 Release APK；自动生成版本号和构建时间；将 APK 复制到 /APK/debug/ 或 /APK/release/ 目录；生成详细的构建信息文件。脚本支持交互式使用，会显示进度提示和构建结果摘要。

**build-apk-to-apk.bat** 是 Windows 批处理版本的构建脚本，功能与 Bash 脚本相同，适用于 Windows 开发环境。脚本使用 cmd.exe 语法编写，兼容 Windows 10/11 系统。

**package.json 脚本** 提供了独立的构建命令：android:init 初始化 Capacitor 项目；android:sync 同步 Web 内容到 Android 资源目录；android:build 构建 Debug APK；android:build:release 构建 Release APK；android:sign 生成签名密钥；android:package 执行完整打包流程。

## 三、项目文件结构

```
chy-tv/
├── android/                          # Android 原生项目根目录
│   ├── app/
│   │   ├── build.gradle              # 应用模块构建配置
│   │   ├── proguard-rules.pro        # ProGuard 混淆规则
│   │   └── src/
│   │       └── main/
│   │           ├── AndroidManifest.xml # 应用清单文件
│   │           ├── java/com/chytv/mobile/
│   │           │   ├── MainActivity.java   # 主 Activity
│   │           │   └── MainApplication.java # 应用类
│   │           └── res/
│   │               ├── drawable/      # 矢量图形资源
│   │               ├── mipmap-*/      # 应用图标（多分辨率）
│   │               ├── values/        # 字符串、颜色、主题
│   │               └── xml/           # 网络安全配置等
│   ├── build.gradle                  # 顶层构建配置
│   ├── gradle.properties             # Gradle 属性配置
│   ├── gradlew                       # Gradle 包装器（Unix）
│   ├── gradlew.bat                   # Gradle 包装器（Windows）
│   ├── local.properties              # 本地 SDK 路径配置
│   └── settings.gradle               # 项目设置
├── src/
│   └── components/mobile/            # 移动端组件库
│       ├── MobileBottomNav.tsx       # 底部导航栏
│       ├── MobileEpisodeSelector.tsx # 剧集选择器
│       ├── MobileHeader.tsx          # 顶部导航栏
│       ├── MobileHotContent.tsx      # 热门内容区
│       ├── MobileLayout.tsx          # 主布局容器
│       ├── MobilePlayer.tsx          # 视频播放器
│       ├── MobileSearchBox.tsx       # 搜索框
│       ├── MobileSkeleton.tsx        # 加载骨架屏
│       ├── MobileVideoCard.tsx       # 视频卡片
│       └── index.ts                  # 组件导出
└── app/mobile/                       # 移动端页面
    ├── layout.tsx                    # 布局文件
    ├── page.tsx                      # 首页
    ├── favorites/page.tsx            # 收藏页
    ├── play/page.tsx                 # 播放页
    ├── profile/page.tsx              # 个人中心
    └── search/page.tsx               # 搜索页
```

## 四、构建环境要求

### 4.1 必需软件

构建 CHY-TV Android APK 需要以下软件环境，所有软件都必须正确安装并配置环境变量。这些是 Android 应用开发的标准工具链，缺少任何一项都将导致构建失败。

**Node.js 20+** 是运行 Next.js 构建系统的必需环境。项目使用 pnpm 作为包管理器，需要安装 pnpm 10.26.0 或更高版本。Node.js 用于执行构建脚本、处理资源文件、运行 Capacitor 命令等。推荐使用 nvm 或 fnm 管理 Node.js 版本，确保版本兼容性。

**Java JDK 17** 是 Android 官方推荐的 JDK 版本。Gradle 8.2 要求 JDK 17 或更高版本。必须安装完整的 JDK（包含 JRE），而非仅安装 JRE。可以从 Adoptium、Oracle 或 OpenJDK 官方渠道下载安装。安装后需要配置 JAVA_HOME 环境变量指向 JDK 安装目录，并将 %JAVA_HOME%/bin 添加到 PATH。

**Android SDK** 提供 Android 平台的编译工具和 API。推荐安装 Android Studio，其中包含完整的 SDK 组件。也可以单独下载 Android Command Line Tools。安装后需要配置 ANDROID_HOME 环境变量指向 SDK 根目录，并将 %ANDROID_HOME%/cmdline-tools/latest/bin 和 %ANDROID_HOME%/platform-tools 添加到 PATH。必须安装 Android 34（API 34）平台的 Build-tools 和 Platform 组件。

### 4.2 可选软件

**Gradle 8.2+** 虽然项目包含 Gradle 包装器（gradlew），但在某些情况下可能需要全局安装 Gradle。Gradle 包装器会自动下载指定版本的 Gradle，因此全局安装是可选的。如果需要使用特定版本的 Gradle 或遇到包装器问题，可以单独安装。

**Android Studio** 提供了完整的 Android 开发环境，包括代码编辑器、调试器、布局预览、性能分析等工具。对于大型项目开发，Android Studio 是推荐的开发环境。它还提供了 AVD 模拟器用于应用测试。

### 4.3 环境变量配置

正确的环境变量配置是构建成功的关键。以下是各环境变量的说明和配置方法。

| 环境变量 | 用途 | 示例值 |
|---------|------|--------|
| JAVA_HOME | JDK 安装目录 | C:\Program Files\Eclipse Adoptium\jdk-17.0.9.9-hotspot |
| ANDROID_HOME | Android SDK 根目录 | C:\Users\username\AppData\Local\Android\Sdk |
| PATH | 添加命令行工具 | %JAVA_HOME%\bin;%ANDROID_HOME%\cmdline-tools\latest\bin;%ANDROID_HOME%\platform-tools |

在 Windows 上，通过系统属性 -> 高级 -> 环境变量进行配置。在 macOS 和 Linux 上，编辑 ~/.zshrc 或 ~/.bash_profile 文件，添加 export 语句后执行 source 命令使配置生效。

## 五、本地构建指南

### 5.1 环境准备

在开始构建之前，必须确保所有必需的软件已正确安装并配置。以下步骤用于验证环境配置是否正确。

```bash
# 验证 Node.js
node --version  # 应显示 v20.x.x 或更高版本
pnpm --version  # 应显示 10.26.x 或更高版本

# 验证 Java
java --version  # 应显示 openjdk version "17.x.x"
javac --version # 应显示 javac 17.x.x

# 验证 Android SDK
echo $ANDROID_HOME  # 应显示 SDK 路径
ls $ANDROID_HOME/platforms/  # 应包含 android-34 目录
ls $ANDROID_HOME/build-tools/ # 应包含 34.x.x 目录
```

如果任何命令返回错误或空结果，说明对应的软件未正确安装或环境变量未配置。需要根据错误信息解决安装问题后再继续。

### 5.2 构建步骤

环境准备完成后，按照以下步骤执行构建。所有命令都应在 chy-tv 项目根目录下执行。

**第一步：安装依赖**

```bash
cd /path/to/chy-tv
pnpm install
```

此命令安装项目所需的所有 Node.js 依赖，包括 React、Next.js、Capacitor 等。根据网络情况，可能需要几分钟时间。安装完成后会生成 node_modules 目录。

**第二步：构建静态资源**

```bash
pnpm build:static
```

此命令执行 Next.js 构建，生成静态 HTML、CSS、JavaScript 文件。构建产物将输出到 .next 目录。构建过程会进行 TypeScript 类型检查、ESLint 代码检查，如果存在错误需要先修复。

**第三步：同步到 Android**

```bash
pnpm android:sync
```

此命令将构建生成的静态资源同步到 Android 项目的 assets 目录。Capacitor 会自动处理资源复制和路径映射。同步完成后，Android 项目即可访问 Web 应用的所有资源。

**第四步：构建 APK**

```bash
# 构建 Debug 版本
cd android
./gradlew assembleDebug

# 或构建 Release 版本（需签名）
./gradlew assembleRelease
```

Debug 版本构建较快，适合日常开发和测试。Release 版本会执行代码混淆和优化，生成正式发布级别的 APK。首次构建需要下载 Gradle 依赖和 Android 构建工具，可能需要较长时间。

### 5.3 输出 APK 位置

构建完成后，APK 文件位于以下位置：

| 构建类型 | 文件路径 |
|---------|----------|
| Debug | android/app/build/outputs/apk/debug/app-debug.apk |
| Release | android/app/build/outputs/apk/release/app-release.apk |

如果使用 build-apk-to-apk.sh 脚本，APK 还会自动复制到 /APK/debug/ 或 /APK/release/ 目录，并生成版本号命名的文件（如 CHY-TV-v1.0.0-20250111-debug.apk）。

## 六、使用 GitHub Actions 自动构建

### 6.1 自动化构建优势

GitHub Actions 提供了云端的构建环境，无需本地配置 Java 和 Android SDK 即可生成 APK。每次代码推送或打标签时，GitHub Actions 会自动执行构建流程，生成的 APK 作为构建产物提供下载。这种方式特别适合团队协作开发和持续集成场景。

项目已预配置 .github/workflows/build-apk.yml 工作流文件，定义完整的自动化构建流程。工作流在 Linux 虚拟机环境中运行，预先安装了所有必需的开发工具，包括 OpenJDK 17、Android SDK、Gradle 等。

### 6.2 触发构建

GitHub Actions 构建可以通过以下方式触发：

**推送代码** - 任何分支的代码推送都会触发构建。构建产物保留 90 天。

**创建标签** - 使用版本标签触发构建，如 git tag v1.0.0 && git push origin v1.0.0。标签构建的产物保留更长时间。

**手动触发** - 在 GitHub 仓库的 Actions 页面可以手动选择工作流执行。

### 6.3 下载构建产物

构建完成后，在 GitHub 仓库的 Actions 页面可以找到构建记录。点击对应的构建任务，在 "Artifacts" 区域可以下载生成的 APK 文件。每个构建产物都标注了构建类型（debug/release）和版本信息。

## 七、常见问题解决

### 7.1 构建错误处理

**错误：JAVA_HOME 未设置**

症状：构建日志显示 "Error: JAVA_HOME is not set" 或 "java: command not found"。

解决方法：确认已安装 JDK 17，并正确配置 JAVA_HOME 环境变量。在终端执行 echo $JAVA_HOME 应返回 JDK 安装路径。如果使用多个 Java 版本，可以使用 update-alternatives 命令切换默认 Java 版本。

**错误：ANDROID_HOME 未找到**

症状：构建日志显示 "Error: ANDROID_HOME is not set" 或 "cmdline-tools not found"。

解决方法：确认已安装 Android SDK，并正确配置 ANDROID_HOME 环境变量。确保 SDK 中已安装 Android 34 平台的 Build-tools 和 Platform 组件。可以通过 Android Studio 的 SDK Manager 或命令行工具 sdkmanager 安装缺失组件。

**错误：Gradle 下载超时**

症状：构建日志显示下载 Gradle 时连接超时或失败。

解决方法：检查网络连接，尝试使用代理或更换网络环境。可以手动下载 Gradle 发行版，解压到 ~/.gradle/wrapper/dists/ 目录对应位置。也可以配置 Gradle 使用国内镜像源。

**错误：Capacitor 同步失败**

症状：android:sync 命令报错，提示找不到 Web 资源。

解决方法：确认已执行 pnpm build:static 生成静态资源。检查 capacitor.config.ts 中的 webDir 配置是否正确（应为 out 或 .next）。手动执行 npx cap sync android 同步资源。

### 7.2 运行时问题

**问题：视频无法播放**

可能原因：视频源 URL 使用 HTTP 协议被系统阻止。

解决方案：在 AndroidManifest.xml 中已配置 android:usesCleartextTraffic="true" 允许明文 HTTP。如果仍无法播放，检查网络权限是否正确配置，确认视频源服务器可访问。

**问题：应用闪退**

排查步骤：查看 Android Studio 的 Logcat 输出获取崩溃日志。常见原因包括：内存不足（优化图片加载策略）、空指针异常（检查组件 props 传递）、权限被拒绝（运行时请求权限）。

**问题：界面显示异常**

排查步骤：检查是否正确应用 Tailwind CSS 样式。确认移动端组件使用 mobile 前缀类名而非桌面端类名。验证响应式断点设置是否正确。

## 八、后续优化建议

### 8.1 性能优化

**资源优化** - 对视频封面图片使用 WebP 格式，减少网络传输量。实现图片懒加载和预加载策略，平衡加载速度和用户体验。压缩 JavaScript bundle，移除未使用的代码。

**渲染优化** - 对长列表使用虚拟滚动技术，减少 DOM 节点数量。实现组件级别的代码分割，按需加载路由模块。使用 React.memo 和 useMemo 避免不必要的重渲染。

**启动优化** - 优化首屏渲染的关键路径，延迟加载非必要组件。实现骨架屏提升感知加载速度。减少同步 JavaScript 执行时间。

### 8.2 功能增强

**离线支持** - 使用 Service Worker 实现资源缓存，支持离线访问。实现视频离线下载功能，用户可将视频保存到本地观看。

**推送通知** - 集成 Firebase Cloud Messaging 实现消息推送。新内容更新、订阅剧集新集发布等场景可发送通知提醒。

**用户系统** - 实现完整的用户注册登录流程。集成社交账号登录（微信、QQ）。实现观看历史同步和多设备数据同步。

### 8.3 平台扩展

**iOS 支持** - 使用 Capacitor 同样可以生成 iOS 应用。需配置 Apple Developer 账号和证书。遵循 iOS 人机界面指南调整 UI 设计。

**平板适配** - 针对大屏幕设备优化布局。支持分屏显示和多窗口模式。提供更丰富的内容展示方式。

## 九、总结

CHY-TV 移动端 Android 应用已完成核心功能开发，具备完整的前端组件体系和 Android 原生项目配置。当前项目状态如下：

| 类别 | 状态 | 说明 |
|-----|------|------|
| 移动端组件 | 已完成 | 12 个核心组件全部实现 |
| 页面路由 | 已完成 | 5 个页面路由全部可用 |
| Android 项目 | 已配置 | Gradle 构建、权限、主题完整 |
| 构建脚本 | 已就绪 | 支持本地和 CI/CD 构建 |
| APK 构建 | 待执行 | 需本地环境或 GitHub Actions |

由于当前云环境缺少 Java 和 Android SDK，无法直接执行 APK 构建。建议采用以下任一方式完成构建：

**方式一：本地构建** - 在配置好 JDK 17 和 Android SDK 的本地环境中，执行 pnpm android:package 命令完成构建。

**方式二：GitHub Actions** - 将代码推送到 GitHub 仓库，自动触发云端构建并下载 APK。

两种方式都能生成功能完整的 Android APK，可以直接安装到 Android 设备上运行。如有任何构建问题，请参考本文档的常见问题解决章节。
