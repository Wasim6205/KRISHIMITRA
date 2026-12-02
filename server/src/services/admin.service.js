import mongoose from 'mongoose';
import AuditLog from '../models/AuditLog.js';
import FarmerQuestion from '../models/FarmerQuestion.js';
import KnowledgeArticle from '../models/KnowledgeArticle.js';
import MandiPriceRecord from '../models/MandiPriceRecord.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';

async function logAudit(actor, action, resourceType, resourceId, metadata = {}) {
  await AuditLog.create({
    actorId: actor.id,
    actorRole: actor.role,
    action,
    resourceType,
    resourceId: String(resourceId),
    metadata
  });
}

export async function listUsersForAdmin({ role, search } = {}) {
  const filter = {};
  if (role && role !== 'All') filter.role = role;
  if (search && search.trim()) {
    const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: rx }, { identifier: rx }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).limit(100);
  return users.map((u) => u.toSafeDTO());
}

export async function updateUserAccountByAdmin(userId, adminActor, { accountStatus, role }) {
  if (!mongoose.isValidObjectId(userId)) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
  }

  const changes = {};
  if (accountStatus) {
    if (String(user._id) === String(adminActor.id) && accountStatus === 'suspended') {
      throw new AppError(400, 'CANNOT_SUSPEND_SELF', 'You cannot suspend your own admin account.');
    }
    user.accountStatus = accountStatus;
    changes.accountStatus = accountStatus;
  }
  if (role) {
    user.role = role;
    changes.role = role;
  }

  await user.save();
  await logAudit(adminActor, 'ADMIN_UPDATE_USER', 'user', user._id, changes);
  return user.toSafeDTO();
}

export async function assignMentorToQuestion(questionId, mentorId, adminActor) {
  if (!mongoose.isValidObjectId(questionId)) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }
  if (!mongoose.isValidObjectId(mentorId)) {
    throw new AppError(400, 'INVALID_MENTOR_ID', 'Invalid mentor identifier.');
  }

  const [question, mentor] = await Promise.all([
    FarmerQuestion.findById(questionId),
    User.findById(mentorId)
  ]);

  if (!question) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }
  if (!mentor || mentor.role !== 'mentor' || mentor.accountStatus !== 'active') {
    throw new AppError(
      400,
      'INVALID_MENTOR',
      'Target user must be an active Agriculture Mentor account.'
    );
  }

  question.assignedMentorId = mentor._id;
  question.assignedMentorName = mentor.name;
  if (question.status === 'Pending') {
    question.status = 'Under Review';
  }
  await question.save();

  await logAudit(adminActor, 'ADMIN_ASSIGN_MENTOR', 'question', question._id, {
    mentorId: String(mentor._id)
  });

  return question.toSafeDTO();
}

export async function getAdminReports() {
  const [userCounts, questionCounts, articlesCount, mandiCount, recentLogs] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    FarmerQuestion.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    KnowledgeArticle.countDocuments({ reviewStatus: 'published' }),
    MandiPriceRecord.countDocuments(),
    AuditLog.find().sort({ createdAt: -1 }).limit(15).lean()
  ]);

  const Product = mongoose.models.Product;
  const CropLot = mongoose.models.CropLot;
  const Deal = mongoose.models.Deal;
  const Consultation = mongoose.models.Consultation;

  const [productsCount, lotsCount, dealsCount, consultationsCount] = await Promise.all([
    Product ? Product.countDocuments() : Promise.resolve(0),
    CropLot ? CropLot.countDocuments() : Promise.resolve(0),
    Deal ? Deal.countDocuments() : Promise.resolve(0),
    Consultation ? Consultation.countDocuments() : Promise.resolve(0)
  ]);

  return {
    usersByRole: Object.fromEntries(userCounts.map((r) => [r._id, r.count])),
    questionsByStatus: Object.fromEntries(questionCounts.map((q) => [q._id, q.count])),
    publishedArticles: articlesCount,
    mandiRecords: mandiCount,
    products: productsCount,
    cropLots: lotsCount,
    confirmedDeals: dealsCount,
    consultations: consultationsCount,
    recentAuditLogs: recentLogs.map((l) => ({
      id: String(l._id),
      action: l.action,
      resourceType: l.resourceType,
      resourceId: l.resourceId,
      createdAt: l.createdAt
    }))
  };
}

export async function createArticleByAdmin(payload, adminActor) {
  const slug =
    payload.slug ||
    payload.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
      '-' +
      Date.now().toString(36);

  const article = await KnowledgeArticle.create({
    ...payload,
    slug,
    reviewStatus: payload.reviewStatus || 'published',
    reviewer: payload.reviewer || `Admin Verified (${adminActor.name})`
  });

  await logAudit(adminActor, 'ADMIN_CREATE_ARTICLE', 'article', article._id, { slug });
  return article.toSafeDTO();
}

export async function createMandiRecordByAdmin(payload, adminActor) {
  const record = await MandiPriceRecord.create(payload);
  await logAudit(adminActor, 'ADMIN_CREATE_MANDI_RECORD', 'mandi_record', record._id, {
    crop: record.crop,
    sourceType: record.sourceType
  });
  return record.toSafeDTO();
}
