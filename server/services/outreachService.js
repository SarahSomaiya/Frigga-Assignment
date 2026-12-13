import { OutreachDraft } from '../models/OutreachDraft.js';
import { Startup } from '../models/Startup.js';
import { Contact } from '../models/Contact.js';
import { Opportunity } from '../models/Opportunity.js';
import { User } from '../models/User.js';
import { geminiService } from './geminiService.js';
import { ApiError } from '../utils/apiHelpers.js';

export function createOutreachService(llmProvider = geminiService) {
  return {
    async generateAndSaveDraft({ userId, startupId, purpose, tone }) {
      const [user, startup, contacts, opportunities] = await Promise.all([
        User.findById(userId),
        Startup.findById(startupId).lean(),
        Contact.find({ startup: startupId }).lean(),
        Opportunity.find({ startup: startupId }).lean(),
      ]);

      if (!user) throw new ApiError(404, 'User not found.');
      if (!startup) throw new ApiError(404, 'Startup not found.');

      const generated = await llmProvider.generatePersonalizedEmail({
        user: user.toJSON(),
        startup,
        contacts,
        opportunities,
        purpose,
        tone,
      });

      const sourcesUsed = (startup.sourceUrls || []).map((s) => ({
        sourceType: s.sourceType || 'Web Source',
        title: s.title || startup.name,
        url: s.url,
      }));

      const draft = await OutreachDraft.create({
        user: userId,
        startup: startupId,
        purpose,
        tone,
        subject: generated.subject,
        body: generated.body,
        status: 'draft',
        personalizationPoints: generated.personalizationPoints,
        profilePoints: generated.profilePoints,
        sourcesUsed,
      });

      return OutreachDraft.findById(draft._id)
        .populate('startup', 'name normalizedDomain website industry location')
        .lean();
    },

    async listUserDrafts(userId) {
      return OutreachDraft.find({ user: userId })
        .populate('startup', 'name normalizedDomain website industry location')
        .sort({ updatedAt: -1 })
        .lean();
    },

    async updateDraft({ userId, draftId, updates }) {
      const draft = await OutreachDraft.findOne({ _id: draftId, user: userId });
      if (!draft) {
        throw new ApiError(404, 'Outreach draft not found.');
      }

      if (updates.subject !== undefined) draft.subject = updates.subject;
      if (updates.body !== undefined) draft.body = updates.body;
      if (updates.purpose !== undefined) draft.purpose = updates.purpose;
      if (updates.tone !== undefined) draft.tone = updates.tone;

      await draft.save();

      return OutreachDraft.findById(draft._id)
        .populate('startup', 'name normalizedDomain website industry location')
        .lean();
    },

    async updateDraftStatus({ userId, draftId, status }) {
      const draft = await OutreachDraft.findOneAndUpdate(
        { _id: draftId, user: userId },
        { $set: { status } },
        { new: true }
      )
        .populate('startup', 'name normalizedDomain website industry location')
        .lean();

      if (!draft) {
        throw new ApiError(404, 'Outreach draft not found.');
      }
      return draft;
    },

    async deleteDraft({ userId, draftId }) {
      const deleted = await OutreachDraft.findOneAndDelete({ _id: draftId, user: userId }).lean();
      if (!deleted) {
        throw new ApiError(404, 'Outreach draft not found.');
      }
      return deleted;
    },
  };
}

export const outreachService = createOutreachService();
