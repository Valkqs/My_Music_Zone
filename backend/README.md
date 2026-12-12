# QQMusicApi

## 在 Valk’s Music Zone 中运行

本目录合并自 [jsososo/QQMusicApi 的 13b08af](https://github.com/jsososo/QQMusicApi/tree/13b08af)，保留上游 [GPL-3.0 许可证](LICENSE)。2026-12-12 的整合将歌曲、专辑、歌手、搜索、收藏和评论的请求提取到 [util/catalog.mjs](util/catalog.mjs)，供原路由和 [read-only.mjs](read-only.mjs) 共用。网站通过 Nuxt 的 [server/api](../server/api) 调用只读模块。部署按[项目根目录说明](../README.md)进行，无需在本目录安装依赖或启动 Express。

`QQ_MUSIC_UIN` 和 `QQ_MUSIC_COOKIE` 是服务端的可选收藏配置。配置前请确认愿意公开展示相应账号的收藏专辑。播放只使用访客权限，曲目有试听限制时只提供平台返回的试听片段。未获授权的音频无法播放或下载。

在仓库根目录执行 `node --test backend/test/read-only.test.mjs` 可离线验证请求、缓存、试听权限和评论导出所需的数据格式。

## 上游项目的独立使用说明

[![NPM](https://img.shields.io/npm/v/qq-music-api.svg)](https://www.npmjs.com/package/qq-music-api)
[![github](https://img.shields.io/badge/github-QQMusicApi-brightgreen.svg)](https://github.com/jsososo/QQMusicApi)
[![GitHub Pages Star](https://img.shields.io/github/stars/jsososo/QQMusicApi.svg)](https://github.com/jsososo/QQMusicApi)


接口参考：

[接口文档 Github](https://jsososo.github.io/QQMusicApi/#/)

[接口文档 Vercel](https://qq-api-soso.vercel.app/)


## 快速上手

### Node 服务

```shell script
git clone git@github.com:jsososo/QQMusicApi.git

yarn

yarn start
```

### Docker

```shell script
yarn build:docker

yarn start:docker
```


### npm

```shell script
yarn add qq-music-api
```

#### 接口调用

```javascript
const qqMusic = require('qq-music-api');

// 部分接口依赖 cookie, 这里穿参可以使用字符串或对象
qqMusic.setCookie('xxx=xxx; xxx=xxx;');
// or
qqMusic.setCookie({ a: 'xxx', b: 'xxx' });

qqMusic.api('search', { key: '周杰伦' })
    .then(res => console.log(res))
    .catch(err => console.log('接口调用出错'))

qqMusic.api('search', { key: '周杰伦' })
    .then((res) => console.log('搜索周杰伦：', res))
    .catch(err => console.log('接口调用出错'))

qqMusic.api('search/hot')
    .then((res) => console.log('热搜词：', res))
    .catch(err => console.log('接口调用出错'))//

// 刷新登陆
qqMusic.api('user/refresh')
```

#### 获取当前cookie

```javascript
const qqMusic = require('qq-music-api');

console.log(qqMusic.cookie);
```

#### 获取当前 cookie 用户
```javascript
const qqMusic = require('qq-music-api');

console.log(qqMusic.uin);
```


