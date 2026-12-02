import { getPublishedArticleBySlug, listPublishedArticles } from '../services/article.service.js';
import { sendSuccess } from '../utils/response.js';

export async function getArticles(req, res, next) {
  try {
    const { search, category, crop, region, page, limit } = req.query;
    const result = await listPublishedArticles({ search, category, crop, region, page, limit });
    return sendSuccess(res, 200, { articles: result.articles }, result.meta);
  } catch (err) {
    return next(err);
  }
}

export async function getArticleDetail(req, res, next) {
  try {
    const article = await getPublishedArticleBySlug(req.params.slug);
    return sendSuccess(res, 200, { article });
  } catch (err) {
    return next(err);
  }
}
