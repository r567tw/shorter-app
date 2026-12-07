# shorter-app

使用 Vue 3 和 Vite 的短網址介面。登入需要 Laravel 已有的使用者帳號。

## 本機開發

在 Laravel 專案根目錄啟動後端：

```sh
php artisan serve --host=127.0.0.1 --port=8000
```

在另一個終端啟動前端：

```sh
cd shorter-app
npm ci
npm run dev
```

開啟 Vite 顯示的網址。開發模式會將 `/api` 代理到 `http://127.0.0.1:8000`。可複製 `.env.example` 為 `.env.local`，用 `SHORTER_DEV_TARGET` 指定其他 Laravel 位址。

## 建置

執行 `npm run build` 可將靜態檔案輸出至 `dist/`。

## GitHub Pages

在 GitHub 儲存庫的 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**。推送至 `main` 後會自動建置及部署，也可在 **Actions → Deploy GitHub Pages** 手動執行。

正式環境的設定在 [`.github/workflows/pages.yml`](.github/workflows/pages.yml) 的建置步驟。

- `VITE_API_ORIGIN` 設為 `https://project.r567tw.cc`，前端會加上 `/api`。
- `VITE_SHORT_URL_BASE` 設為 `https://project.r567tw.cc/s`，前端會加上 `/{code}`。日後短網址的網域或路徑前綴變更時，修改此值並重新部署。

Laravel 的 API CORS 設定須允許來源 `https://r567tw.github.io`，以及前端使用的 `Authorization` 和 `Content-Type` 標頭。所有 `VITE_` 設定都會公開在前端，請將密碼、權杖及私鑰留在後端。
