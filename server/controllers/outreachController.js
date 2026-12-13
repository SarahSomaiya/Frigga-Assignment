import { outreachService } from '../services/outreachService.js';
import { asyncHandler, sendSuccess } from '../utils/apiHelpers.js';

export const generateOutreach = asyncHandler(async (req, res) => {
  const draft = await outreachService.generateAndSaveDraft({
    userId: req.user._id,
    startupId: req.body.startupId,
    purpose: req.body.purpose,
    tone: req.body.tone,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Personalized outreach draft generated.',
    data: draft,
  });
});

export const listOutreachDrafts = asyncHandler(async (req, res) => {
  const drafts = await outreachService.listUserDrafts(req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Outreach drafts retrieved.',
    data: drafts,
  });
});

export const updateOutreachDraft = asyncHandler(async (req, res) => {
  const updated = await outreachService.updateDraft({
    userId: req.user._id,
    draftId: req.params.id,
    updates: req.body,
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Outreach draft updated.',
    data: updated,
  });
});

export const updateOutreachStatus = asyncHandler(async (req, res) => {
  const updated = await outreachService.updateDraftStatus({
    userId: req.user._id,
    draftId: req.params.id,
    status: req.body.status,
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Outreach draft status updated.',
    data: updated,
  });
});

export const deleteOutreachDraft = asyncHandler(async (req, res) => {
  await outreachService.deleteDraft({
    userId: req.user._id,
    draftId: req.params.id,
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Outreach draft deleted.',
    data: { id: req.params.id },
  });
});
