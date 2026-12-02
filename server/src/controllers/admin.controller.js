import {
  assignMentorToQuestion,
  createArticleByAdmin,
  createMandiRecordByAdmin,
  getAdminReports,
  listUsersForAdmin,
  updateUserAccountByAdmin
} from '../services/admin.service.js';
import { sendSuccess } from '../utils/response.js';

export async function getUsers(req, res, next) {
  try {
    const users = await listUsersForAdmin({
      role: req.query.role,
      search: req.query.search
    });
    return sendSuccess(res, 200, { users });
  } catch (err) {
    return next(err);
  }
}

export async function patchUser(req, res, next) {
  try {
    const user = await updateUserAccountByAdmin(req.params.id, req.user, req.validatedBody);
    return sendSuccess(res, 200, { user });
  } catch (err) {
    return next(err);
  }
}

export async function patchQuestionAssignment(req, res, next) {
  try {
    const question = await assignMentorToQuestion(
      req.params.id,
      req.validatedBody.mentorId,
      req.user
    );
    return sendSuccess(res, 200, { question });
  } catch (err) {
    return next(err);
  }
}

export async function getReports(_req, res, next) {
  try {
    const report = await getAdminReports();
    return sendSuccess(res, 200, { report });
  } catch (err) {
    return next(err);
  }
}

export async function postArticle(req, res, next) {
  try {
    const article = await createArticleByAdmin(req.validatedBody, req.user);
    return sendSuccess(res, 201, { article });
  } catch (err) {
    return next(err);
  }
}

export async function postMandiRecord(req, res, next) {
  try {
    const price = await createMandiRecordByAdmin(req.validatedBody, req.user);
    return sendSuccess(res, 201, { price });
  } catch (err) {
    return next(err);
  }
}
