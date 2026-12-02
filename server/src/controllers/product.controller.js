import { getProductById, listVerifiedProducts } from '../services/product.service.js';
import { sendSuccess } from '../utils/response.js';

export async function getProducts(req, res, next) {
  try {
    const { crop, target, search } = req.query;
    const products = await listVerifiedProducts({ crop, target, search });
    return sendSuccess(res, 200, { products });
  } catch (err) {
    return next(err);
  }
}

export async function getProductDetail(req, res, next) {
  try {
    const product = await getProductById(req.params.id);
    return sendSuccess(res, 200, { product });
  } catch (err) {
    return next(err);
  }
}
