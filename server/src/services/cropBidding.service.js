import mongoose from 'mongoose';
import Bid from '../models/Bid.js';
import CropLot from '../models/CropLot.js';
import Deal from '../models/Deal.js';
import MandiPriceRecord from '../models/MandiPriceRecord.js';
import { ensureSeededMandiRecords } from './mandi.service.js';
import { attachImagesToScope } from './upload.service.js';
import { AppError } from '../utils/AppError.js';

/**
 * Decimal-safe server multiplication using integer cents/paise scale (x100 each -> /10000).
 */
export function computeDecimalSafeTotal(pricePerUnit, quantity) {
  const rateScaled = Math.round(Number(pricePerUnit) * 100);
  const qtyScaled = Math.round(Number(quantity) * 100);
  return Math.round((rateScaled * qtyScaled) / 100) / 100;
}

export async function publishCropLot(farmer, payload) {
  const lot = await CropLot.create({
    farmerId: farmer.id,
    farmerName: farmer.name,
    crop: payload.crop,
    variety: payload.variety || '',
    quantity: payload.quantity,
    unit: payload.unit,
    state: payload.state,
    district: payload.district,
    qualityDescription: payload.qualityDescription || '',
    imageIds: [],
    closingAt: payload.closingAt,
    status: 'open'
  });

  if (payload.imageIds?.length) {
    try {
      const attached = await attachImagesToScope(
        farmer.id,
        payload.imageIds,
        'crop_lot',
        lot._id
      );
      lot.imageIds = attached;
      await lot.save();
    } catch (err) {
      await CropLot.deleteOne({ _id: lot._id });
      throw err;
    }
  }

  return lot.toSafeDTO();
}

export async function listCropLots(actor, { scope = 'open', crop } = {}) {
  const filter = {};
  if (scope === 'mine' && actor.role === 'farmer') {
    filter.farmerId = actor.id;
  } else if (scope === 'my_bids' && actor.role === 'buyer') {
    const buyerBids = await Bid.find({ buyerId: actor.id }).select('lotId').lean();
    const lotIds = [...new Set(buyerBids.map((b) => String(b.lotId)))];
    filter._id = { $in: lotIds };
  } else {
    filter.status = 'open';
  }

  if (crop && crop !== 'All') {
    filter.crop = new RegExp(crop.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }

  const lots = await CropLot.find(filter).sort({ createdAt: -1 }).limit(50);

  // Attach non-blocking Mandi reference snapshot per crop
  await ensureSeededMandiRecords();
  const cropNames = [...new Set(lots.map((l) => l.crop))];
  const mandiRefs = cropNames.length
    ? await MandiPriceRecord.find({ crop: { $in: cropNames } }).sort({ recordDate: -1 }).lean()
    : [];

  const mandiByCrop = {};
  for (const m of mandiRefs) {
    if (!mandiByCrop[m.crop]) {
      mandiByCrop[m.crop] = {
        market: m.market,
        modalPrice: m.modalPrice,
        unit: m.unit,
        recordDate: m.recordDate,
        sourceType: m.sourceType,
        sourceRef: m.sourceRef,
        isSample: m.sourceType === 'sample'
      };
    }
  }

  return lots.map((lot) => ({
    ...lot.toSafeDTO(),
    mandiReference: mandiByCrop[lot.crop] || null
  }));
}

export async function getCropLotDetail(lotId, actor) {
  if (!mongoose.isValidObjectId(lotId)) {
    throw new AppError(404, 'LOT_NOT_FOUND', 'Crop lot not found.');
  }

  const lot = await CropLot.findById(lotId);
  if (!lot) {
    throw new AppError(404, 'LOT_NOT_FOUND', 'Crop lot not found.');
  }

  await ensureSeededMandiRecords();
  const mandiRef = await MandiPriceRecord.findOne({
    crop: new RegExp(`^${lot.crop.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
  }).sort({ recordDate: -1 });

  let deal = null;
  if (lot.status === 'deal_confirmed') {
    const dealDoc = await Deal.findOne({ lotId: lot._id });
    if (
      dealDoc &&
      (String(dealDoc.farmerId) === String(actor.id) ||
        String(dealDoc.buyerId) === String(actor.id))
    ) {
      deal = dealDoc.toSafeDTO();
    }
  }

  return {
    lot: lot.toSafeDTO(),
    mandiReference: mandiRef ? mandiRef.toSafeDTO() : null,
    deal
  };
}

export async function placeBidOnLot(lotId, buyer, { pricePerUnit, terms }) {
  if (!mongoose.isValidObjectId(lotId)) {
    throw new AppError(404, 'LOT_NOT_FOUND', 'Crop lot not found.');
  }

  const lot = await CropLot.findById(lotId);
  if (!lot) {
    throw new AppError(404, 'LOT_NOT_FOUND', 'Crop lot not found.');
  }

  if (String(lot.farmerId) === String(buyer.id)) {
    throw new AppError(403, 'SELF_BID_FORBIDDEN', 'You cannot place a bid on your own crop lot.');
  }

  if (lot.status !== 'open') {
    throw new AppError(400, 'LOT_CLOSED', 'This crop lot is no longer open for bids.');
  }

  if (Date.now() > new Date(lot.closingAt).getTime()) {
    throw new AppError(400, 'LOT_DEADLINE_PASSED', 'Bidding deadline has passed for this lot.');
  }

  const totalAmount = computeDecimalSafeTotal(pricePerUnit, lot.quantity);

  const bid = await Bid.create({
    lotId: lot._id,
    buyerId: buyer.id,
    buyerName: buyer.name,
    pricePerUnit,
    totalAmount,
    terms: terms || '',
    status: 'active'
  });

  return bid.toSafeDTO();
}

export async function listBidsForLot(lotId, actor) {
  if (!mongoose.isValidObjectId(lotId)) {
    throw new AppError(404, 'LOT_NOT_FOUND', 'Crop lot not found.');
  }

  const lot = await CropLot.findById(lotId);
  if (!lot) {
    throw new AppError(404, 'LOT_NOT_FOUND', 'Crop lot not found.');
  }

  const isOwner = String(lot.farmerId) === String(actor.id);
  if (isOwner) {
    const bids = await Bid.find({ lotId: lot._id }).sort({ createdAt: -1 });
    return bids.map((b) => b.toSafeDTO());
  }

  if (actor.role === 'buyer') {
    const ownBids = await Bid.find({ lotId: lot._id, buyerId: actor.id }).sort({ createdAt: -1 });
    return ownBids.map((b) => b.toSafeDTO());
  }

  throw new AppError(403, 'FORBIDDEN_BID_VIEW', 'You do not have permission to view these bids.');
}

export async function acceptBidOnLot(lotId, farmer, bidId) {
  if (!mongoose.isValidObjectId(lotId) || !mongoose.isValidObjectId(bidId)) {
    throw new AppError(404, 'RESOURCE_NOT_FOUND', 'Lot or bid not found.');
  }

  const existingLot = await CropLot.findById(lotId);
  if (!existingLot) {
    throw new AppError(404, 'LOT_NOT_FOUND', 'Crop lot not found.');
  }

  if (String(existingLot.farmerId) !== String(farmer.id)) {
    throw new AppError(403, 'FORBIDDEN_LOT_OWNER', 'Only the owning farmer can accept a bid.');
  }

  // Idempotent confirmation check for same bidId
  if (existingLot.status === 'deal_confirmed') {
    if (String(existingLot.acceptedBidId) === String(bidId)) {
      const existingDeal = await Deal.findOne({ lotId: existingLot._id });
      return {
        lot: existingLot.toSafeDTO(),
        deal: existingDeal.toSafeDTO()
      };
    }
    throw new AppError(
      409,
      'DEAL_ALREADY_CONFIRMED',
      'A deal has already been confirmed with another buyer for this lot.'
    );
  }

  if (existingLot.status !== 'open') {
    throw new AppError(400, 'LOT_CLOSED', 'This crop lot is closed.');
  }

  const bid = await Bid.findOne({ _id: bidId, lotId: existingLot._id, status: 'active' });
  if (!bid) {
    throw new AppError(404, 'BID_NOT_FOUND', 'Selected active bid not found for this lot.');
  }

  // Atomic conditional state transition prevents race-condition double acceptance
  const updatedLot = await CropLot.findOneAndUpdate(
    { _id: existingLot._id, farmerId: farmer.id, status: 'open' },
    {
      $set: {
        status: 'deal_confirmed',
        acceptedBidId: bid._id,
        acceptedAt: new Date()
      }
    },
    { new: true }
  );

  if (!updatedLot) {
    const racedLot = await CropLot.findById(existingLot._id);
    if (racedLot?.status === 'deal_confirmed' && String(racedLot.acceptedBidId) === String(bidId)) {
      const existingDeal = await Deal.findOne({ lotId: racedLot._id });
      return { lot: racedLot.toSafeDTO(), deal: existingDeal.toSafeDTO() };
    }
    throw new AppError(
      409,
      'DEAL_ALREADY_CONFIRMED',
      'A deal has already been confirmed for this lot.'
    );
  }

  await Promise.all([
    Bid.updateOne({ _id: bid._id }, { $set: { status: 'accepted' } }),
    Bid.updateMany({ lotId: updatedLot._id, _id: { $ne: bid._id } }, { $set: { status: 'not_selected' } })
  ]);

  const deal = await Deal.create({
    lotId: updatedLot._id,
    farmerId: updatedLot.farmerId,
    farmerName: updatedLot.farmerName,
    buyerId: bid.buyerId,
    buyerName: bid.buyerName,
    acceptedBidId: bid._id,
    crop: updatedLot.crop,
    variety: updatedLot.variety,
    quantity: updatedLot.quantity,
    unit: updatedLot.unit,
    ratePerUnit: bid.pricePerUnit,
    totalAmount: bid.totalAmount,
    terms: bid.terms,
    confirmedAt: updatedLot.acceptedAt
  });

  return {
    lot: updatedLot.toSafeDTO(),
    deal: deal.toSafeDTO()
  };
}
