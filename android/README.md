# 开窍 Android App

极简 WebView 壳工程（不依赖 Gradle / Android Studio 也能构建），把 https://learn.818ysz.com 包装成可安装的安卓 App。

- 包名 `com.yszt.kaiqiao`，应用名「开窍」，minSdk 24（Android 7.0+），targetSdk 34
- 站内链接（`*.818ysz.com`）留在 App 内；站外链接、邮件/电话交给系统浏览器/拨号
- 返回键：网页可后退则后退，首页再按一次退出
- 断网时显示本地离线页（`assets/offline.html`），可「重新加载」或「回到首页」
- 网页里的朗读（`speechSynthesis`）通过 `assets/tts_shim.js` 接到系统 TTS，App 内也能朗读
- 顶部 3dp 细进度条；进度、开窍记录、登录 Cookie 与网页端一致

## 构建

需要 JDK 17、Android SDK platform-34 与 build-tools 34.0.0（脚本里路径在 `build.sh` 顶部可改），
再设置环境变量 `KAIQIAO_KEYSTORE_PASS`（签名 keystore 口令；`kaiqiao-release.jks` 不入库）。

```bash
bash build.sh   # 产物：dist/kaiqiao-1.0.0.apk
```

## 结构

- `AndroidManifest.xml`、`res/`（图标来自 `shared/kaiqiao-logo/logo-app.png`）
- `java/com/yszt/kaiqiao/MainActivity.java`（全部逻辑）
- `assets/tts_shim.js`、`assets/offline.html`
- 线上下载：https://learn.818ysz.com/app/kaiqiao.apk（文件在服务器 `/www/wwwroot/kaiqiao-dl/app/`，由 `kaiqiao-dl.service` 127.0.0.1:8090 提供，cloudflared `learn.818ysz.com/app/*` 转发）
