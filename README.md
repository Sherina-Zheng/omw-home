# 归家的路 · OMW Home

深夜回家的纽约地铁通知 app，优先服务中文用户。通知来自 MTA 官方公开的实时数据。

## 现在有什么

- 欢迎页：选语言（中文 / English / Español）
- 选线路：按颜色分行，简/繁切换
- 今晚的通知：MTA 实时通知，只显示你选的线路，每分钟更新；可以切换中文 / Español / English
- 通知详情：译文、「对你意味着什么」、MTA 英文原文，以及「发给联系人」「查看回家路线」
- 回家：选出发站和离家最近的车站，app 用 MTA 实时列车数据找直达或换乘一次的路线，按到家时间排序
- 路线详情：约几分钟、几点到家（已算入延误）、下一班车、怎么走（上车、换乘、到达），可把到家时间发给联系人
- 分享：选联系人，消息可编辑，打开微信（分享面板）、WhatsApp 或短信，由你自己按发送
- 设置：通知语言（简体 / 繁體 / English / Español）、同时显示英文原文、我的线路、联系人、10 种背景色

联系人、线路和设置只保存在手机上。

## 翻译是怎么工作的

```
手机  ──（通知编号 + 目标语言）──▶  我们的 Supabase 函数  ──▶  MTA 官方数据（读原文）
                                       │
                                       └──（MTA 通知原文）──▶  DeepL 或 Claude（翻译）
```

- 手机只发送通知编号和语言，不发送任何个人信息。
- 函数自己去 MTA 读原文，所以它只能翻译真正的 MTA 通知。
- 每条通知的每个版本、每种语言只翻译一次，结果存在 Supabase 里，所有用户共用。
- 没配置 Supabase 时，app 照常运行，只是显示英文原文。

## 一次性设置翻译（在 Supabase 网页上操作）

1. 在 supabase.com 新建一个项目（和 Boop 分开）。
2. 左边栏 **SQL Editor** → 新建查询，粘贴 `supabase/schema.sql` 的全部内容，点 **Run**。
3. 在 deepl.com 注册免费的 DeepL API（Developer 方案），复制 API key。
4. 左边栏 **Edge Functions** → **Secrets**，加一项：名字 `DEEPL_API_KEY`，值是 DeepL 的 key。
5. **Edge Functions** → **Deploy a new function** → **Via Editor**，函数名填 `translate`，删掉示例代码，粘贴 `supabase/functions/translate/index.ts` 的全部内容，点 **Deploy function**。
6. 打开这个函数的设置，把 JWT 验证（Verify JWT）关掉。这个函数不需要登录。
7. **Settings → API Keys** 里复制 Project URL 和 publishable key，在 `omw-home` 文件夹建 `.env` 文件（参考 `.env.example`）。
8. 重新运行 `npx expo start --tunnel ngrok --clear`。

正式上线想换成 Claude：在 Secrets 里加 `ANTHROPIC_API_KEY` 和 `TRANSLATOR=claude`。之前的 DeepL 译文会保留，Claude 会重新翻译并多给「标题」和「对你意味着什么」。

## 在你的 Mac 上运行

```bash
cd ~/Desktop/omw-home
git pull
npm install --legacy-peer-deps
npx expo start --tunnel ngrok --clear
```

用 iPhone 相机扫二维码，在 Expo Go 里打开。手机和电脑不在同一个网络也可以（tunnel 模式）。

## 上线到 App Store（需要 Apple 开发者账号）

1. 安装打包工具并登录 Expo 账号：`npm install -g eas-cli && eas login`
2. 在项目里第一次连接 EAS：`cd ~/Desktop/omw-home && eas init`
3. `.env` 不会被上传去打包，所以要把里面两个公开设置（不是密钥）推给 EAS，否则装好的 App 不会翻译。在项目文件夹里运行这两行，一行给正式版，一行给内测版：
   - `EXPO_NO_KEYCHAIN=1 npx eas-cli env:push --environment production --path .env`
   - `EXPO_NO_KEYCHAIN=1 npx eas-cli env:push --environment preview --path .env`
   - 检查：`EXPO_NO_KEYCHAIN=1 npx eas-cli env:list --environment production` 应该能看到 `EXPO_PUBLIC_SUPABASE_URL` 和 `EXPO_PUBLIC_SUPABASE_KEY`。
   - 打包时如果出现 `No environment variables ... found for the production environment`，说明这一步没做好。
4. 打包 iPhone 正式版：`eas build --platform ios --profile production`（第一次会让你登录 Apple 账号，证书由 EAS 自动处理）。
5. 上传到 App Store Connect / TestFlight：`eas submit --platform ios`
6. 隐私政策网页在 `docs/privacy.html`。在 GitHub 仓库 Settings → Pages 里选 main 分支的 `/docs` 文件夹，网址会是 `https://sherina-zheng.github.io/omw-home/privacy.html`。

App ID（bundle identifier）是 `com.omwhome.app`。

## 代码在哪里

- `src/app/` 每个文件是一个页面（expo-router）
- `src/lib/mta.js` 读取和解析 MTA 通知
- `src/lib/alerts.js` 通知和译文的共享状态
- `src/lib/translate.js` 调用翻译函数，并在手机上缓存译文
- `src/lib/strings.js` 界面文字（简体、繁體、英文、西班牙文）
- `src/lib/theme.js` 10 种背景色（默认：归家暖灰）
- `src/lib/realtime.js` 直接从 MTA 读实时列车（手机直连 MTA，不经过我们的服务器）
- `src/lib/planner.js` 找路线
- `src/data/stations.json` MTA 官方车站数据（来自 MTA 静态 GTFS，线路大改时需要更新）
- `supabase/` 翻译函数和数据表
