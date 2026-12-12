# Valk’s Music Zone

[www.valksmusic.top](https://www.valksmusic.top/) 是青衫的音乐空间。首页延用原站的金华水景、头像和六张唱片封面，支持切换唱片架和曲目列表。音乐库可按歌曲、专辑或歌手搜索，支持查看专辑、翻阅歌手作品、播放队列和浏览器本地收藏。阅读随笔时可以直接播放文中的音乐。

## 运行

使用 Node.js 22.12 以上的 22 LTS 版本和 pnpm 11。在仓库根目录执行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

开发地址为 [localhost:3000](http://localhost:3000)。生产构建和离线测试也从根目录执行。

```sh
pnpm test
pnpm build
HOST=127.0.0.1 PORT=18437 pnpm start
```

## 音乐服务

- 网站从 [My_Music_Zone 的 09a19e7](https://github.com/Valkqs/My_Music_Zone/commit/09a19e7a1a2eb1e00beced2c97ebd063bea673b3) 继续开发。通过 Git subtree 将 [jsososo/QQMusicApi 的 13b08af](https://github.com/jsososo/QQMusicApi/tree/13b08afd3180cc74d76fff208956b77a560abd22) 合入 `backend/`，保留其 [GPL-3.0 许可证](backend/LICENSE) 和来源记录。上游代码与本次改动见 [backend/README.md](backend/README.md)。
- Nuxt 3 和 Pinia 负责页面与播放器。Nitro 的 `server/api/` 调用 [后端只读模块](backend/read-only.mjs)，与原后端共用 [QQ 请求定义](backend/util/catalog.mjs)。只需一个 Node 进程。无需另装旧 Express 服务依赖或开放管理接口。
- 音频由 QQ 音乐直接向浏览器提供。游客可播放的范围会随地区、曲目及平台授权变化。试听会在播放器中标明，无法播放时可打开 QQ 音乐页面。仅平台允许下载的完整曲目可以保存。批量下载可能需要浏览器允许保存多个文件。评论每批最多导出 200 条，若还有内容，可点击“导出下一批”。
- 初次运行无需凭据。首页优先展示配置账号的收藏，未配置、不可见或获取失败时使用 [原站唱片架](utils/collection.js)。如希望公开展示账号收藏，可通过服务器环境变量配置 `QQ_MUSIC_UIN`，仅在确有需要时配置 `QQ_MUSIC_COOKIE`。两者只供服务端收藏请求使用。切勿在仓库、前端或日志中放入真实凭据。请勿使用历史提交中的登录信息。
- “我喜欢”存储在当前浏览器的 localStorage，与站主的 QQ 音乐收藏独立。

## 添加随笔

在 `content/blog/` 下添加 Markdown 文件，文件名采用英文字母、数字、下划线或连字符。图片放在 `public/journal/` 下。示例如下。

```md
---
title: '听见时间'
date: '2026-12-12'
description: '写在钟声响起之后。'
cover: '/journal/f2_ynlitw.webp'
---

::player[songmid=001JKtPQ27PCwk]
```

文章会在构建时打包，支持受信任的 HTML。只发布已审阅的文件。首页和两篇原有随笔的 Cloudinary 图片已随项目保存。

## 部署

生产端使用 [systemd 配置](deploy/music-zone.service) 和 [Nginx 配置](deploy/music-zone.conf)。站点通过 HTTPS 对外服务。仅向服务器传输 `.output/` 的内容，在 `/opt/music-zone/releases/<版本>/` 下解压后应直接包含 `public/` 和 `server/`。

1. 确认服务器安装了 Node 22、Nginx 和 Certbot，且已通过 Webroot `/var/lib/music-zone-acme` 为域名签发证书。Nginx 配置引用此证书及 Certbot 的 TLS 配置文件。
2. 将 `/opt/music-zone/current` 链接到新版本目录。可选的 `/etc/music-zone.env` 仅供 root 读取，变量名见 [.env.example](.env.example)。
3. 安装服务文件至 `/etc/systemd/system/music-zone.service`，执行 `systemctl daemon-reload` 和 `systemctl enable --now music-zone`。验证 `http://127.0.0.1:18437/api/articles` 能返回文章列表。
4. 将 Nginx 文件安装至 `/etc/nginx/conf.d/music-zone.conf`，确认 `nginx -t` 成功后重载。检查 HTTP 跳转、HTTPS、搜索和实际播放。
5. 后续发布保留上个版本，切换软链接后执行 `systemctl restart music-zone`。如需回滚，将链接指回旧目录并重启该服务。
