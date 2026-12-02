import mongoose from 'mongoose';
import FarmerQuestion from '../models/FarmerQuestion.js';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { attachImagesToScope } from './upload.service.js';

export const SAMPLE_FARMER_QUESTIONS = [
  {
    id: 'sample-q-wheat-rust',
    isSample: true,
    crop: 'Wheat',
    district: 'Sehore',
    farmerName: 'Ramesh Verma (Sample)',
    assignedMentorName: 'Dr. Ananya Deshmukh',
    title: 'Yellow powdery stripes on Lokwan wheat leaves after morning dew',
    description:
      'Seeing narrow yellow-orange powdery lines along upper leaves in 2 acres of 55-day Lokwan wheat after cool foggy mornings. Should I spray urea or wait?',
    status: 'Answered',
    createdAt: '2026-11-28T07:30:00.000Z',
    responses: [
      {
        id: 'sample-r-1',
        authorName: 'Dr. Ananya Deshmukh',
        authorRole: 'mentor',
        kind: 'mentor_reply',
        text: 'Stop extra urea top-dressing immediately, as lush nitrogen growth speeds up Yellow Rust spread. Inspect 5 spots across your plot and check if orange dust wipes onto your finger. Confirm with an Agriculture Mentor on video before choosing an ICAR-recommended foliar spray.',
        createdAt: '2026-11-28T10:15:00.000Z'
      }
    ]
  },
  {
    id: 'sample-q-soybean-ymv',
    isSample: true,
    crop: 'Soybean',
    district: 'Dewas',
    farmerName: 'Kailash Choudhary (Sample)',
    assignedMentorName: 'Dr. Virendra Sharma',
    title: 'Yellow-green mosaic patches and curling on JS 20-34 soybean leaves',
    description:
      'Upper trifoliate leaves are showing patchy yellow mottling and slight downward cupping in 35-day-old soybean with tiny whiteflies underneath.',
    status: 'Answered',
    createdAt: '2026-11-27T09:00:00.000Z',
    responses: [
      {
        id: 'sample-r-2',
        authorName: 'Dr. Virendra Sharma',
        authorRole: 'mentor',
        kind: 'mentor_reply',
        text: 'This matches early Yellow Mosaic Virus (YMV) vectored by whiteflies. Carefully rogue and bag heavily infected plants without shaking whiteflies onto healthy plants, and place 8-10 yellow sticky traps per acre.',
        createdAt: '2026-11-27T11:40:00.000Z'
      }
    ]
  },
  {
    id: 'sample-q-tomato-blight',
    isSample: true,
    crop: 'Tomato',
    district: 'Nashik',
    farmerName: 'Sunita Pawar (Sample)',
    assignedMentorName: 'Dr. Virendra Sharma',
    title: 'Brown concentric rings on lower tomato leaves after drip cycle',
    description:
      'Lower older leaves near the soil show dark brown target-like spots with yellowing halos in 45-day drip-irrigated tomato.',
    status: 'Answered',
    createdAt: '2026-11-26T08:15:00.000Z',
    responses: [
      {
        id: 'sample-r-3',
        authorName: 'Dr. Virendra Sharma',
        authorRole: 'mentor',
        kind: 'mentor_reply',
        text: 'Target-board concentric rings indicate probable Early Blight. Switch drip irrigation to early morning so leaves stay dry by dusk, prune bottom infected leaves safely away from the plot, and verify approved Copper Oxychloride / Mancozeb labels in Crop Store.',
        createdAt: '2026-11-26T12:10:00.000Z'
      }
    ]
  },
  {
    id: 'sample-q-onion-thrips',
    isSample: true,
    crop: 'Onion',
    district: 'Indore',
    farmerName: 'Suresh Patidar (Sample)',
    assignedMentorName: 'Dr. Ananya Deshmukh',
    title: 'Silvery streaks and twisted leaf tips in Red Nashik onion',
    description:
      'Noticing whitish silvery patches and dried leaf tips across sunny ridges of 40-day Red Nashik onion during dry warm weather.',
    status: 'Under Review',
    createdAt: '2026-11-29T06:45:00.000Z',
    responses: [
      {
        id: 'sample-r-4',
        authorName: 'Dr. Ananya Deshmukh',
        authorRole: 'mentor',
        kind: 'mentor_reply',
        text: 'Silvery rasping streaks strongly suggest onion thrips infestation. Inspect leaf bases for tiny straw-coloured nymphs and install blue sticky traps; upload a close-up leaf-sheath photo if curling exceeds 15% of plants.',
        createdAt: '2026-11-29T09:20:00.000Z'
      }
    ]
  },
  {
    id: 'sample-q-chana-wilt',
    isSample: true,
    crop: 'Chickpea (Chana)',
    district: 'Vidisha',
    farmerName: 'Mahendra Lodhi (Sample)',
    assignedMentorName: 'Dr. Ananya Deshmukh',
    title: 'Afternoon drooping and dark collar rot near roots in Desi Chana',
    description:
      'Scattered patches of 30-day chickpea droop every afternoon and recover slightly overnight; pulling a plant shows brown-black discolouration near the root collar.',
    status: 'More Information Required',
    createdAt: '2026-11-30T11:00:00.000Z',
    responses: [
      {
        id: 'sample-r-5',
        authorName: 'Dr. Ananya Deshmukh',
        authorRole: 'mentor',
        kind: 'mentor_reply',
        text: 'Could be Fusarium wilt or Collar Rot. Avoid heavy flood irrigation immediately and attach a daylight photo of a lengthwise split taproot so we can confirm soil-borne fungal spread before suggesting Trichoderma drenching.',
        createdAt: '2026-11-30T13:10:00.000Z'
      }
    ]
  }
];

export function listSampleQuestionsForActor() {
  return SAMPLE_FARMER_QUESTIONS;
}

export async function createFarmerQuestion(farmer, payload) {
  const user = await User.findById(farmer.id).select('name');
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'Farmer account not found.');
  }

  const question = await FarmerQuestion.create({
    farmerId: farmer.id,
    farmerName: user.name,
    crop: payload.crop,
    district: payload.district || '',
    title: payload.title,
    description: payload.description,
    imageIds: [],
    status: 'Pending'
  });

  if (payload.imageIds && payload.imageIds.length > 0) {
    try {
      const attachedIds = await attachImagesToScope(
        farmer.id,
        payload.imageIds,
        'question',
        question._id
      );
      question.imageIds = attachedIds;
      await question.save();
    } catch (err) {
      await FarmerQuestion.deleteOne({ _id: question._id });
      throw err;
    }
  }

  return question.toSafeDTO();
}

export async function listQuestionsForActor(actor, { status } = {}) {
  const filter = {};
  if (actor.role === 'farmer') {
    filter.farmerId = actor.id;
  } else if (actor.role === 'mentor') {
    filter.assignedMentorId = actor.id;
  } else if (actor.role !== 'admin') {
    throw new AppError(403, 'FORBIDDEN_ROLE', 'You cannot view farmer questions.');
  }

  if (status && status !== 'All') {
    filter.status = status;
  }

  const rows = await FarmerQuestion.find(filter).sort({ updatedAt: -1 }).limit(50);
  return rows.map((q) => q.toSafeDTO());
}

export async function getQuestionByIdForActor(questionId, actor) {
  if (!mongoose.isValidObjectId(questionId)) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }

  const question = await FarmerQuestion.findById(questionId);
  if (!question) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }

  const isOwner = actor.role === 'farmer' && String(question.farmerId) === String(actor.id);
  const isAssignedMentor =
    actor.role === 'mentor' &&
    question.assignedMentorId &&
    String(question.assignedMentorId) === String(actor.id);
  const isAdmin = actor.role === 'admin';

  if (!isOwner && !isAssignedMentor && !isAdmin) {
    throw new AppError(403, 'FORBIDDEN_QUESTION_ACCESS', 'You do not have access to this question.');
  }

  return question.toSafeDTO();
}

export async function addQuestionResponse(questionId, actor, { text }) {
  if (!mongoose.isValidObjectId(questionId)) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }

  const question = await FarmerQuestion.findById(questionId);
  if (!question) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }

  if (actor.role === 'mentor') {
    if (!question.assignedMentorId || String(question.assignedMentorId) !== String(actor.id)) {
      throw new AppError(
        403,
        'MENTOR_NOT_ASSIGNED',
        'Only the assigned Agriculture Mentor can respond to this question.'
      );
    }
    question.responses.push({
      authorId: actor.id,
      authorName: actor.name,
      authorRole: 'mentor',
      text,
      kind: 'mentor_reply'
    });
    if (question.status === 'Pending') {
      question.status = 'Under Review';
    }
  } else if (actor.role === 'farmer') {
    if (String(question.farmerId) !== String(actor.id)) {
      throw new AppError(403, 'FORBIDDEN_QUESTION_ACCESS', 'You can only reply to your own questions.');
    }
    question.responses.push({
      authorId: actor.id,
      authorName: actor.name,
      authorRole: 'farmer',
      text,
      kind: 'farmer_followup'
    });
  } else {
    throw new AppError(
      403,
      'FORBIDDEN_ROLE',
      'Only the assigned Agriculture Mentor or owning Farmer can post responses.'
    );
  }

  await question.save();
  return question.toSafeDTO();
}

export async function updateQuestionStatusByMentor(questionId, mentor, { status }) {
  if (!mongoose.isValidObjectId(questionId)) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }

  const question = await FarmerQuestion.findById(questionId);
  if (!question) {
    throw new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
  }

  if (!question.assignedMentorId || String(question.assignedMentorId) !== String(mentor.id)) {
    throw new AppError(
      403,
      'MENTOR_NOT_ASSIGNED',
      'Only the assigned Agriculture Mentor can update this question status.'
    );
  }

  question.status = status;
  await question.save();
  return question.toSafeDTO();
}
