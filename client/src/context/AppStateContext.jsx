import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { startupService } from '../services/startupService';
import { bookmarkService } from '../services/bookmarkService';
import { outreachService } from '../services/outreachService';
import { profileService } from '../services/profileService';
import { analyticsService } from '../services/analyticsService';

const EMPTY_PROFILE = {
  fullName: '',
  email: '',
  headline: '',
  education: '',
  university: '',
  graduationYear: '',
  technicalSkills: [],
  programmingLanguages: [],
  projects: [],
  experience: '',
  careerInterests: [],
  preferredLocations: [],
  resumeSummary: '',
};

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const { isAuthenticated, user, updateSessionUser } = useAuth();

  const [startups, setStartups] = useState([]);
  const [savedStartups, setSavedStartups] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [profileCompleteness, setProfileCompleteness] = useState(0);
  const [analyticsOverview, setAnalyticsOverview] = useState(null);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspaceError, setWorkspaceError] = useState('');

  const [settings, setSettings] = useLocalStorage('vr_workspace_settings_v1', {
    compactTables: false,
    defaultOutreachTone: 'Professional',
    defaultOutreachPurpose: 'Internship Inquiry',
  });

  const refreshWorkspace = useCallback(async () => {
    if (!isAuthenticated) return;
    setWorkspaceLoading(true);
    setWorkspaceError('');

    try {
      const [startupRes, bookmarkRes, draftRes, profileRes, analyticsRes] = await Promise.all([
        startupService.getStartups({ limit: 50 }),
        bookmarkService.getBookmarks(),
        outreachService.listDrafts(),
        profileService.getProfile(),
        analyticsService.getOverview(),
      ]);

      setStartups(startupRes.items || []);
      setSavedStartups((bookmarkRes || []).map((b) => b.startup));
      setDrafts(draftRes || []);
      setProfile(profileRes.user?.profile || EMPTY_PROFILE);
      setProfileCompleteness(profileRes.completeness ?? 0);
      setAnalyticsOverview(analyticsRes);
    } catch (err) {
      setWorkspaceError(err.message || 'Failed to connect to VentureRadar API.');
    } finally {
      setWorkspaceLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshWorkspace();
    } else {
      setStartups([]);
      setSavedStartups([]);
      setDrafts([]);
      setProfile(EMPTY_PROFILE);
      setProfileCompleteness(0);
      setAnalyticsOverview(null);
      setWorkspaceError('');
    }
  }, [isAuthenticated, refreshWorkspace]);

  const savedIds = useMemo(() => savedStartups.map((s) => s.id), [savedStartups]);

  const toggleSaveStartup = useCallback(
    async (startupId) => {
      const currentlySaved = savedIds.includes(startupId);
      if (currentlySaved) {
        await bookmarkService.removeBookmark(startupId);
        setSavedStartups((prev) => prev.filter((s) => s.id !== startupId));
        setStartups((prev) =>
          prev.map((s) => (s.id === startupId ? { ...s, isBookmarked: false } : s))
        );
        return false;
      }

      await bookmarkService.addBookmark(startupId);
      const target = startups.find((s) => s.id === startupId);
      if (target) {
        setSavedStartups((prev) => [{ ...target, isBookmarked: true }, ...prev]);
      } else {
        const fresh = await startupService.getStartupById(startupId);
        setSavedStartups((prev) => [fresh, ...prev]);
      }
      setStartups((prev) =>
        prev.map((s) => (s.id === startupId ? { ...s, isBookmarked: true } : s))
      );
      return true;
    },
    [savedIds, startups]
  );

  const runDiscovery = useCallback(
    async (filters) => {
      const result = await startupService.runDiscovery(filters);
      await refreshWorkspace();
      return result;
    },
    [refreshWorkspace]
  );

  const enrichStartup = useCallback(
    async (startupId) => {
      const result = await startupService.enrichStartup(startupId);
      if (result.startup) {
        setStartups((prev) =>
          prev.map((s) => (s.id === startupId ? { ...s, ...result.startup } : s))
        );
      }
      return result;
    },
    []
  );

  const generateOutreachDraft = useCallback(async ({ startupId, purpose, tone }) => {
    const created = await outreachService.generateDraft({ startupId, purpose, tone });
    setDrafts((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateOutreachDraft = useCallback(async (draftId, payload) => {
    const updated = await outreachService.updateDraft(draftId, payload);
    setDrafts((prev) => prev.map((d) => (d.id === draftId ? updated : d)));
    return updated;
  }, []);

  const updateOutreachDraftStatus = useCallback(async (draftId, status) => {
    const updated = await outreachService.updateDraftStatus(draftId, status);
    setDrafts((prev) => prev.map((d) => (d.id === draftId ? updated : d)));
    return updated;
  }, []);

  const deleteOutreachDraft = useCallback(async (draftId) => {
    await outreachService.deleteDraft(draftId);
    setDrafts((prev) => prev.filter((d) => d.id !== draftId));
  }, []);

  const updateProfile = useCallback(
    async (nextProfile) => {
      const res = await profileService.updateProfile(nextProfile);
      setProfile(res.user.profile);
      setProfileCompleteness(res.completeness);
      updateSessionUser({ name: res.user.name, fullName: res.user.name });
      return res;
    },
    [updateSessionUser]
  );

  const activities = useMemo(() => {
    const runs = analyticsOverview?.recentRuns || [];
    return runs.map((run) => ({
      id: run._id,
      type: 'discovery',
      label: `${run.triggerType === 'scheduled' ? 'Scheduled' : 'Manual'} discovery run (${run.status}): ${run.startupsAdded} added, ${run.startupsSkipped} skipped`,
      meta: run.filters?.industry || 'All Sectors',
      timestamp: run.startedAt ? new Date(run.startedAt).toLocaleString() : '—',
    }));
  }, [analyticsOverview]);

  return (
    <AppStateContext.Provider
      value={{
        user,
        startups,
        savedIds,
        savedStartups,
        drafts,
        profile,
        profileCompleteness,
        analyticsOverview,
        activities,
        workspaceLoading,
        workspaceError,
        settings,
        setSettings,
        refreshWorkspace,
        toggleSaveStartup,
        runDiscovery,
        enrichStartup,
        generateOutreachDraft,
        updateOutreachDraft,
        updateOutreachDraftStatus,
        deleteOutreachDraft,
        updateProfile,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
