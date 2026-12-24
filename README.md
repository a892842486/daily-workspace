# 日常手帖 Daily Workspace

把番茄鐘、每日打卡、任務看板、便籤和行事曆放在一起的個人生產力工具。

**[直接在瀏覽器使用](https://a892842486.github.io/daily-workspace/)**，不用註冊。

## 下載

| 平台 | v1.1.0 |
| --- | --- |
| Windows | [x64 (.exe)](https://github.com/a892842486/daily-workspace/releases/download/v1.1.0/v1.1.0_windows_x64.exe) |
| macOS | [.dmg](https://github.com/a892842486/daily-workspace/releases/download/v1.1.0/v1.1.0_mac.dmg) |
| Android | [ARM64 (.apk)](https://github.com/a892842486/daily-workspace/releases/download/v1.1.0/v1.1.0_android_arm64.apk) |

[所有版本與更新紀錄](https://github.com/a892842486/daily-workspace/releases)

## 功能

- **專注：** 番茄鐘、倒數計時、碼表，並記錄每次專注的內容與時間
- **每日規劃：** 每日打卡、任務看板、自由便籤
- **行事曆：** 回顧每天的專注時間、習慣和活動，也能修改紀錄
- **個人化：** 15 種主題、10 種字體、10 種語言，導覽列可以拖曳排序
- **備份：** 匯出與匯入資料，換裝置也能接著用

## 在自己電腦執行

需要 Node.js。

```bash
git clone https://github.com/a892842486/daily-workspace.git
cd daily-workspace
npm install
npm run dev
```

## 技術

React、TypeScript、Tailwind CSS，用 Tauri 封裝成桌面與 Android 應用程式。與 GPT 協作完成。
