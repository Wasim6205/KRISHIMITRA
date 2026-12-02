import {
  acceptBidOnLot,
  getCropLotDetail,
  listBidsForLot,
  listCropLots,
  placeBidOnLot,
  publishCropLot
} from '../services/cropBidding.service.js';
import { sendSuccess } from '../utils/response.js';

export async function createLot(req, res, next) {
  try {
    const lot = await publishCropLot(req.user, req.validatedBody);
    return sendSuccess(res, 201, { lot });
  } catch (err) {
    return next(err);
  }
}

export async function getLots(req, res, next) {
  try {
    const lots = await listCropLots(req.user, {
      scope: req.query.scope,
      crop: req.query.crop
    });
    return sendSuccess(res, 200, { lots });
  } catch (err) {
    return next(err);
  }
}

export async function getLot(req, res, next) {
  try {
    const detail = await getCropLotDetail(req.params.id, req.user);
    return sendSuccess(res, 200, detail);
  } catch (err) {
    return next(err);
  }
}

export async function submitBid(req, res, next) {
  try {
    const bid = await placeBidOnLot(req.params.id, req.user, req.validatedBody);
    return sendSuccess(res, 201, { bid });
  } catch (err) {
    return next(err);
  }
}

export async function getBids(req, res, next) {
  try {
    const bids = await listBidsForLot(req.params.id, req.user);
    return sendSuccess(res, 200, { bids });
  } catch (err) {
    return next(err);
  }
}

export async function acceptBid(req, res, next) {
  try {
    const result = await acceptBidOnLot(req.params.id, req.user, req.validatedBody.bidId);
    return sendSuccess(res, 200, result);
  } catch (err) {
    return next(err);
  }
}
