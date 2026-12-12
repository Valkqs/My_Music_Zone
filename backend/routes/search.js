module.exports = {
  // 搜索
  '/': async ({req, res, request, cache}) => {
    let {
      pageNo = 1,
      pageSize = 20,
      key,
      t = 0, // 0：单曲，2：歌单，7：歌词，8：专辑，9：歌手，12：mv
      raw,
    } = req.query;
    let total = 0;

    if (!key) {
      return res.send({
        result: 500,
        errMsg: '关键词不能为空',
      });
    }

    const cacheKey = `search_${key}_${pageNo}_${pageSize}_${t}`;
    const cacheData = cache.get(cacheKey);
    if (cacheData) {
      res && res.send(cacheData);
      return cacheData;
    }
    const typeMap = {
      0: 'song',
      2: 'songlist',
      7: 'lyric',
      8: 'album',
      12: 'mv',
      9: 'singer',
    };

    if (!typeMap[t]) {
      return res.send({
        result: 500,
        errMsg: '搜索类型错误，检查一下参数 t',
      });
    }

    const {search} = await import('../util/catalog.mjs');
    const options = search(key, t, pageNo, pageSize);
    if (Number(t) === 2) {
      options.url = 'https://c.y.qq.com/soso/fcgi-bin/client_music_search_songlist?remoteplace=txt.yqq.playlist';
      options.data = {query: key, page_no: pageNo - 1, num_per_page: pageSize};
    }
    const result = await request(options);

    if (Number(raw)) {
      return res.send(result);
    }

    // 下面是数据格式的美化
    const {keyword} = result.data;
    const keyMap = {
      0: 'song',
      2: '',
      7: 'lyric',
      8: 'album',
      12: 'mv',
      9: 'singer',
    };
    const searchResult =
      (keyMap[t] ? result.data[keyMap[t]] : result.data) || [];
    const {
      list,
      curpage,
      curnum,
      totalnum,
      page_no,
      num_per_page,
      display_num,
    } = searchResult;

    switch (Number(t)) {
      case 2:
        pageNo = page_no + 1;
        pageSize = num_per_page;
        total = display_num;
        break;
      default:
        pageNo = curpage;
        pageSize = curnum;
        total = totalnum;
        break;
    }

    const resData = {
      result: 100,
      data: {
        list,
        pageNo,
        pageSize,
        total,
        key: keyword || key,
        t,
        type: typeMap[t],
      },
      // header: req.header(),
      // req: JSON.parse(JSON.stringify(req)),
    };
    cache.set(cacheKey, resData, 120);
    res.send && res.send(resData);
    return resData;
  },

  // 热搜词
  '/hot': async ({req, res, request}) => {
    const {raw} = req.query;
    const result = await request({
      url: 'https://c.y.qq.com/splcloud/fcgi-bin/gethotkey.fcg',
    });
    if (Number(raw)) {
      return res.send(result);
    }
    res.send({
      result: 100,
      data: result.data.hotkey,
    });
  },

  // 快速搜索
  '/quick': async ({req, res, request}) => {
    const {raw, key} = req.query;
    if (!key) {
      return res.send({
        result: 500,
        errMsg: 'key ?',
      });
    }
    const result = await request(
      `https://c.y.qq.com/splcloud/fcgi-bin/smartbox_new.fcg?key=${key}&g_tk=5381`,
    );
    if (Number(raw)) {
      return res.send(result);
    }
    return res.send({
      result: 100,
      data: result.data,
    });
  },
};
