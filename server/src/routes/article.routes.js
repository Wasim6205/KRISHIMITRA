import { Router } from 'express';
import { getArticleDetail, getArticles } from '../controllers/article.controller.js';

const router = Router();

router.get('/', getArticles);
router.get('/:slug', getArticleDetail);

export default router;
