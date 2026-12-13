import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../context/ToastContext';
import { OutreachContextPanel } from '../../components/outreach/OutreachContextPanel';
import { OutreachEditorPanel } from '../../components/outreach/OutreachEditorPanel';
import { OutreachProvenancePanel } from '../../components/outreach/OutreachProvenancePanel';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export function OutreachStudioPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    startups,
    profile,
    profileCompleteness,
    drafts,
    workspaceLoading,
    workspaceError,
    refreshWorkspace,
    generateOutreachDraft,
    updateOutreachDraft,
    updateOutreachDraftStatus,
    deleteOutreachDraft,
    settings,
  } = useAppState();
  const { addToast } = useToast();

  const initialCompanyId = searchParams.get('company') || startups[0]?.id || '';
  const [selectedCompanyId, setSelectedCompanyId] = useState(initialCompanyId);
  const [purpose, setPurpose] = useState(settings.defaultOutreachPurpose || 'Internship Inquiry');
  const [tone, setTone] = useState(settings.defaultOutreachTone || 'Professional');
  const [activeDraftId, setActiveDraftId] = useState(null);
  const [draftStatus, setDraftStatus] = useState('draft');

  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [personalizationPoints, setPersonalizationPoints] = useState([]);
  const [profilePoints, setProfilePoints] = useState([]);
  const [sourcesUsed, setSourcesUsed] = useState([]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [copied, setCopied] = useState(false);
  const [draftToDelete, setDraftToDelete] = useState(null);

  const selectedStartup = useMemo(
    () => startups.find((s) => s.id === selectedCompanyId) || startups[0] || null,
    [startups, selectedCompanyId]
  );

  useEffect(() => {
    const paramId = searchParams.get('company');
    if (paramId && startups.some((s) => s.id === paramId)) {
      setSelectedCompanyId(paramId);
    } else if (!selectedCompanyId && startups[0]?.id) {
      setSelectedCompanyId(startups[0].id);
    }
  }, [searchParams, startups, selectedCompanyId]);

  const applyDraft = (draft) => {
    setActiveDraftId(draft.id);
    setDraftStatus(draft.status || 'draft');
    setSubject(draft.subject || '');
    setBody(draft.body || '');
    setPersonalizationPoints(draft.personalizationPoints || []);
    setProfilePoints(draft.profilePoints || []);
    setSourcesUsed(draft.sourcesUsed || []);
  };

  const handleSelectCompany = (id) => {
    setSelectedCompanyId(id);
    setActiveDraftId(null);
    setDraftStatus('draft');
    setSubject('');
    setBody('');
    setPersonalizationPoints([]);
    setProfilePoints([]);
    setSourcesUsed([]);
    setSearchParams({ company: id });
  };

  const runGeminiGeneration = async () => {
    if (!selectedStartup) return;
    setIsGenerating(true);
    try {
      const created = await generateOutreachDraft({
        startupId: selectedStartup.id,
        purpose,
        tone,
      });
      applyDraft(created);
      addToast({
        title: 'Personalized draft generated',
        description: `Saved to MongoDB for ${selectedStartup.name}.`,
        type: 'success',
      });
    } catch (err) {
      addToast({
        title: 'Outreach generation failed',
        description: err.message,
        type: 'error',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!activeDraftId) {
      addToast({
        title: 'Generate a draft first',
        description: 'Click Generate Draft to create a Gemini-backed draft before saving edits.',
        type: 'warning',
      });
      return;
    }

    setIsSavingDraft(true);
    try {
      const updated = await updateOutreachDraft(activeDraftId, {
        subject,
        body,
        purpose,
        tone,
      });
      applyDraft(updated);
      addToast({
        title: 'Draft updated in MongoDB',
        description: `Saved changes for ${selectedStartup?.name || 'startup'}.`,
        type: 'success',
      });
    } catch (err) {
      addToast({ title: 'Save failed', description: err.message, type: 'error' });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleStatusChange = async (nextStatus) => {
    if (!activeDraftId || nextStatus === draftStatus) return;
    setIsUpdatingStatus(true);
    try {
      const updated = await updateOutreachDraftStatus(activeDraftId, nextStatus);
      setDraftStatus(updated.status || nextStatus);
      addToast({
        title: `Draft marked ${nextStatus}`,
        description: `Status updated in MongoDB for ${updated.startupName || 'draft'}.`,
        type: 'success',
      });
    } catch (err) {
      addToast({ title: 'Status update failed', description: err.message, type: 'error' });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleCopyEmail = async () => {
    const formatted = `Subject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      addToast({
        title: 'Copied to clipboard',
        description: 'Subject and email body ready to paste.',
        type: 'success',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      addToast({
        title: 'Clipboard unavailable',
        description: 'Copy text manually from the editor.',
        type: 'warning',
      });
    }
  };

  const handleLoadDraft = (draft) => {
    if (draft.startupId) {
      setSelectedCompanyId(draft.startupId);
    }
    setPurpose(draft.purpose);
    setTone(draft.tone);
    applyDraft(draft);
    addToast({
      title: 'Loaded saved draft',
      description: `${draft.startupName} · ${draft.purpose}`,
      type: 'info',
    });
  };

  const handleConfirmDelete = async () => {
    if (!draftToDelete) return;
    try {
      await deleteOutreachDraft(draftToDelete.id);
      if (activeDraftId === draftToDelete.id) {
        setActiveDraftId(null);
        setDraftStatus('draft');
        setSubject('');
        setBody('');
      }
      addToast({ title: 'Draft deleted', type: 'info' });
    } catch (err) {
      addToast({ title: 'Delete failed', description: err.message, type: 'error' });
    } finally {
      setDraftToDelete(null);
    }
  };

  if (workspaceLoading && startups.length === 0) {
    return (
      <div className="py-16 flex justify-center">
        <LoadingSpinner label="Loading Outreach Studio" />
      </div>
    );
  }

  if (workspaceError && startups.length === 0) {
    return (
      <EmptyState
        title="Unable to load Outreach Studio"
        description={workspaceError}
        actionLabel="Retry Connection"
        onAction={refreshWorkspace}
      />
    );
  }

  if (startups.length === 0) {
    return (
      <EmptyState
        title="No startups available for outreach"
        description="Discover at least one startup before opening Outreach Studio."
        actionLabel="Discover Startups"
        onAction={() => navigate('/app/discover')}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="border border-[#353535] bg-[#151515] p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#D7FF00] shrink-0 mt-0.5" />
        <p className="text-xs text-[#F4F2EB]/90 leading-relaxed">
          <span className="font-mono uppercase tracking-wider text-[#D7FF00] mr-2">
            Gemini Outreach Synthesis:
          </span>
          Drafts are generated via the Express backend using verified startup intelligence and your
          MongoDB developer profile. Review and copy emails manually — nothing is sent
          automatically.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-3">
          <OutreachContextPanel
            startups={startups}
            selectedStartup={selectedStartup}
            onSelectStartup={handleSelectCompany}
            profile={profile}
            profileCompleteness={profileCompleteness}
          />
        </div>

        <div className="xl:col-span-6">
          <OutreachEditorPanel
            purpose={purpose}
            onPurposeChange={setPurpose}
            tone={tone}
            onToneChange={setTone}
            status={draftStatus}
            onStatusChange={handleStatusChange}
            subject={subject}
            onSubjectChange={setSubject}
            body={body}
            onBodyChange={setBody}
            onGenerate={runGeminiGeneration}
            onRegenerate={runGeminiGeneration}
            onSaveDraft={handleSaveDraft}
            onCopy={handleCopyEmail}
            isGenerating={isGenerating}
            isSavingDraft={isSavingDraft}
            isUpdatingStatus={isUpdatingStatus}
            copied={copied}
            hasGeneratedOnce={Boolean(activeDraftId)}
          />
        </div>

        <div className="xl:col-span-3">
          <OutreachProvenancePanel
            selectedStartup={selectedStartup}
            personalizationPoints={personalizationPoints}
            profilePoints={profilePoints}
            sourcesUsed={sourcesUsed}
            savedDrafts={drafts}
            onLoadDraft={handleLoadDraft}
            onRequestDeleteDraft={setDraftToDelete}
          />
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(draftToDelete)}
        title="Delete Saved Draft"
        description={`Remove the saved outreach draft for ${draftToDelete?.startupName || ''}? This action cannot be undone.`}
        confirmLabel="Delete Draft"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDraftToDelete(null)}
      />
    </div>
  );
}
