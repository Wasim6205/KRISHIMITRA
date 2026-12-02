import { listMandiPrices } from '../services/mandi.service.js';
import { sendSuccess } from '../utils/response.js';

export async function getMandiPrices(req, res, next) {
  try {
    const {
      state,
      district,
      market,
      crop,
      variety,
      sourceType,
      date,
      includeLive,
      page,
      limit
    } = req.query;
    const result = await listMandiPrices({
      state,
      district,
      market,
      crop,
      variety,
      sourceType,
      date,
      includeLive: includeLive === 'true',
      page,
      limit
    });
    return sendSuccess(res, 200, { prices: result.prices }, result.meta);
  } catch (err) {
    return next(err);
  }
}
