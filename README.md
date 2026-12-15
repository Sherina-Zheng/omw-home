# 归家的路 · OMW Home

深夜回家的纽约地铁通知 app，优先服务中文用户。通知来自 MTA 官方公开的实时数据。

## 现在有什么

- 欢迎页：选语言（中文 / English / Español）
- 选线路：按颜色分行，简/繁切换
- 今晚的通知：MTA 实时通知，只显示你选的线路，每分钟更新；可以切换中文 / Español / English
- 通知详情：译文、「对你意味着什么」、MTA 英文原文，以及「发给联系人」「查看回家路线」
- 回家：填出发地和家，看你每条线路今晚的状况；点进去看这条线的通知，并在手机地图里打开回家路线
- 分享：选联系人，消息可编辑，打开微信（分享面板）、WhatsApp 或短信，由你自己按发送
- 设置：通知语言（简体 / 繁體 / English / Español）、同时显示英文原文、我的线路、联系人、10 种背景色

联系人、线路和设置只保存在手机上。

## 翻译是怎么工作的

```
手机  ──（通知编号 + 目标语言）──▶  我们的 Supabase 函数  ──▶  MTA 官方数据（读原文）
                                       │
                                       └──（MTA 通知原文）──▶  Claude（翻译）
```

- 手机只发送通知编号和语言，不发送任何个人信息。
- 函数自己去 MTA 读原文，所以它只能翻译真正的 MTA 通知。
- 每条通知的每个版本、每种语言只翻译一次，结果存在 Supabase 里，所有用户共用。
- 没配置 Supabase 时，app 照常运行，只是显示英文原文。

## 一次性设置翻译（在 Supabase 网页上操作）

1. 在 supabase.com 新建一个项目（和 Boop 分开）。
2. 打开 **SQL Editor**，把 `supabase/schema.sql` 的内容粘贴进去，运行。
3. 打开 **Edge Functions**，新建一个函数，名字填 `translate`，把 `supabase/functions/translate/index.ts` 的内容粘贴进去，部署。
4. 在 Edge Functions 的 **Secrets** 里加一项：名字 `ANTHROPIC_API_KEY`，值是你在 Claude Console（platform.claude.com）里创建的 API key。不要把这个 key 发到聊天里，也不要放进代码。
5. 在项目的 **Settings → API** 里复制 Project URL 和 anon key。在 `omw-home` 文件夹里新建 `.env` 文件（参考 `.env.example`）：

   ```
   EXPO_PUBLIC_SUPABASE_URL=你的 Project URL
   EXPO_PUBLIC_SUPABASE_ANON_KEY=你的 anon key
   ```

   anon key 本来就是公开用的；`.env` 不会被上传到 GitHub。
6. 重新启动 `npx expo start --tunnel ngrok --clear`。

翻译用的模型写在 `index.ts` 第一段的 `MODEL`。

## 在你的 Mac 上运行

```bash
cd ~/Desktop/omw-home
git pull
npm install --legacy-peer-deps
npx expo start --tunnel ngrok --clear
```

用 iPhone 相机扫二维码，在 Expo Go 里打开。手机和电脑不在同一个网络也可以（tunnel 模式）。

## 代码在哪里

- `src/app/` 每个文件是一个页面（expo-router）
- `src/lib/mta.js` 读取和解析 MTA 通知
- `src/lib/alerts.js` 通知和译文的共享状态
- `src/lib/translate.js` 调用翻译函数，并在手机上缓存译文
- `src/lib/strings.js` 界面文字（简体、繁體、英文、西班牙文）
- `src/lib/theme.js` 10 种背景色（默认：归家暖灰）
- `supabase/` 翻译函数和数据表
