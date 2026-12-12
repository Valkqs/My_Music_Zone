const album = {
  // 专辑信息
  '/': async ({req, res, request}) => {
    const {albummid} = req.query;

    if (!albummid) {
      return res.send({
        result: 500,
        errMsg: 'albummid 不能为空',
      });
    }

    try {
      const {albumDetails} = await import('../util/catalog.mjs');
      const result = await request(albumDetails(albummid));
      const {basicInfo, singer, company} = result.albumInfo.data;
      if (result.albumInfo.code !== 0 || !basicInfo.albumMid) {
        return res.send({result: 400, errMsg: '找不到专辑'});
      }
      return res.send({
        result: 100,
        data: {
          ...basicInfo,
          id: basicInfo.albumID,
          mid: basicInfo.albumMid,
          name: basicInfo.albumName,
          title: basicInfo.albumName,
          subTitle: basicInfo.tranName,
          ar: singer.singerList,
          company,
          publishTime: basicInfo.publishDate,
        },
      });
    } catch (err) {
      return res.send({result: 400, errMsg: '获取专辑失败'});
    }
  },

  // 专辑的歌曲信息
  '/songs': async ({req, res, request}) => {
    const {raw, albummid} = req.query;

    if (!albummid) {
      return res.send({
        result: 500,
        errMsg: 'albummid 不能为空',
      });
    }
    const {albumSongs} = await import('../util/catalog.mjs');
    const result = await request(albumSongs(albummid));

    if (Number(raw)) {
      return res.send(result);
    }

    const resData = {
      result: 100,
      data: {
        list: result.albumSonglist.data.songList.map((item) => item.songInfo),
        total: result.albumSonglist.data.totalNum,
        albummid: result.albumSonglist.data.albumMid,
      }
    };

    res && res.send(resData);
    return resData;
  }
};

module.exports = album

