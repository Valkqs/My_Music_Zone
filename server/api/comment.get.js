// server/api/comment.get.js
// 获取评论列表API

import { apiBaseUrl, fullUserCookieString } from '~/server/utils/config';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const { id, pageNo = 1, pageSize = 20, type = 0, biztype = 1 } = query;

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'ID is required' });
  }

  try {
    const params = new URLSearchParams({
      id: String(id),
      pageNo: String(pageNo),
      pageSize: String(pageSize),
      type: String(type),
      biztype: String(biztype),
    });

    const url = `${apiBaseUrl}/comment/?${params.toString()}`;
    console.log('[API Proxy] 请求URL:', url);
    
    const response = await $fetch(url, {
      headers: {
        'Cookie': fullUserCookieString
      }
    });
    
    // 添加调试日志
    console.log('[API Proxy] 评论API响应:', JSON.stringify(response, null, 2));
    
    return response;
  } catch (error) {
    console.error('[API Proxy] 获取评论时发生错误:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch comments from backend.',
    });
  }
});

