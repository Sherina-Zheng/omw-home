# 归家的路 · OMW Home

深夜回家的纽约地铁通知 app，优先服务中文用户。数据来自 MTA 官方公开的实时通知。

## 第一段（现在这个版本）包含

- 欢迎页：选语言（中文 / English / Español）
- 选线路：按颜色分行，简/繁切换
- 今晚的通知：从 MTA 实时拉取，只显示你选的线路，下拉刷新，每分钟自动更新
- 设置：语言、我的线路
- 回家：占位页，之后再做

中文翻译还没接入，现在中文界面下，通知正文先显示 MTA 英文原文。

## 在你的 Mac 上运行

第一次：

```bash
cd ~/Desktop
git clone <这个仓库的地址> omw-home
cd omw-home
npm install --legacy-peer-deps
npx expo install --fix -- --legacy-peer-deps
npx expo start
```

用 iPhone 相机扫二维码，会在 Expo Go 里打开（需要 Expo Go 支持 SDK 58）。

以后每次：

```bash
cd ~/Desktop/omw-home
git pull
npm install --legacy-peer-deps
npx expo start
```

## 代码在哪里

- `src/app/` 每个文件是一个页面（expo-router）
- `src/lib/mta.js` 读取和解析 MTA 通知
- `src/lib/lines.js` 线路和颜色
- `src/lib/strings.js` 界面文字（简体、繁體、英文、西班牙文）
- `src/lib/theme.js` 配色（默认：归家暖灰）
