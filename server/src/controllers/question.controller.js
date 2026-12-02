import {
  addQuestionResponse,
  createFarmerQuestion,
  getQuestionByIdForActor,
  listQuestionsForActor,
  listSampleQuestionsForActor,
  updateQuestionStatusByMentor
} from '../services/question.service.js';
import { sendSuccess } from '../utils/response.js';

export async function createQuestion(req, res, next) {
  try {
    const question = await createFarmerQuestion(req.user, req.validatedBody);
    return sendSuccess(res, 201, { question });
  } catch (err) {
    return next(err);
  }
}

export async function listQuestions(req, res, next) {
  try {
    const questions = await listQuestionsForActor(req.user, { status: req.query.status });
    return sendSuccess(res, 200, { questions });
  } catch (err) {
    return next(err);
  }
}

export async function listSampleQuestions(_req, res, next) {
  try {
    const questions = listSampleQuestionsForActor();
    return sendSuccess(res, 200, { questions });
  } catch (err) {
    return next(err);
  }
}

export async function getQuestionDetail(req, res, next) {
  try {
    const question = await getQuestionByIdForActor(req.params.id, req.user);
    return sendSuccess(res, 200, { question });
  } catch (err) {
    return next(err);
  }
}

export async function postResponse(req, res, next) {
  try {
    const question = await addQuestionResponse(req.params.id, req.user, req.validatedBody);
    return sendSuccess(res, 201, { question });
  } catch (err) {
    return next(err);
  }
}

export async function patchStatus(req, res, next) {
  try {
    const question = await updateQuestionStatusByMentor(
      req.params.id,
      req.user,
      req.validatedBody
    );
    return sendSuccess(res, 200, { question });
  } catch (err) {
    return next(err);
  }
}
