import { useState, useEffect } from 'react';
import { Save, Plus, X, CheckCircle2, User } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../context/ToastContext';
import { profileService } from '../../services/profileService';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';

export function ProfilePage() {
  const { profile, updateProfile, workspaceLoading, workspaceError, refreshWorkspace } =
    useAppState();
  const { addToast } = useToast();

  const [form, setForm] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [langInput, setLangInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [projectName, setProjectName] = useState('');
  const [projectSummary, setProjectSummary] = useState('');

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const completeness = profileService.calculateCompleteness(form);

  const addTag = (field, value, clearFn) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if ((form[field] || []).includes(trimmed)) {
      clearFn('');
      return;
    }
    setForm((prev) => ({ ...prev, [field]: [...(prev[field] || []), trimmed] }));
    clearFn('');
  };

  const removeTag = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: (prev[field] || []).filter((item) => item !== value),
    }));
  };

  const addProject = () => {
    if (!projectName.trim() || !projectSummary.trim()) return;
    setForm((prev) => ({
      ...prev,
      projects: [
        ...(prev.projects || []),
        { name: projectName.trim(), summary: projectSummary.trim() },
      ],
    }));
    setProjectName('');
    setProjectSummary('');
  };

  const removeProject = (idx) => {
    setForm((prev) => ({
      ...prev,
      projects: (prev.projects || []).filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateProfile(form);
      addToast({
        title: 'Developer profile saved',
        description: `Persisted to MongoDB (${res.completeness}% complete).`,
        type: 'success',
      });
    } catch (err) {
      addToast({
        title: 'Profile update failed',
        description: err.message,
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  if (workspaceLoading && !profile.email) {
    return (
      <div className="py-16 flex justify-center">
        <LoadingSpinner label="Loading developer profile" />
      </div>
    );
  }

  if (workspaceError && !profile.email) {
    return (
      <EmptyState
        icon={User}
        title="Unable to load developer profile"
        description={workspaceError}
        actionLabel="Retry"
        onAction={refreshWorkspace}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="border border-[#353535] bg-[#151515] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
              Developer Identity &amp; Outreach Context
            </p>
            <h2 className="font-display font-light text-2xl uppercase tracking-tight text-[#F4F2EB] mt-1">
              My Profile
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-mono text-[10px] uppercase text-[#A5A5A0]">
                Profile Completeness
              </p>
              <p className="font-display text-2xl text-[#D7FF00]">{completeness}%</p>
            </div>
            <Button type="submit" disabled={saving}>
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </div>

        <div className="h-1.5 w-full bg-[#0B0B0B] border border-[#353535]">
          <div
            className="h-full bg-[#D7FF00] transition-all duration-300"
            style={{ width: `${completeness}%` }}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 border border-[#353535] bg-[#151515] p-6 space-y-4">
          <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#D7FF00] border-b border-[#353535] pb-3">
            01 / Personal &amp; Academic Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#A5A5A0] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={form.fullName || ''}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full bg-[#0B0B0B] border border-[#353535] px-3 py-2.5 text-sm text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase text-[#A5A5A0] mb-1.5">
                Account Email
              </label>
              <input
                type="email"
                value={form.email || ''}
                disabled
                className="w-full bg-[#0B0B0B]/60 border border-[#353535] px-3 py-2.5 text-sm text-[#A5A5A0] cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#A5A5A0] mb-1.5">
              Education / Degree
            </label>
            <input
              type="text"
              value={form.education || ''}
              onChange={(e) => setForm({ ...form, education: e.target.value })}
              className="w-full bg-[#0B0B0B] border border-[#353535] px-3 py-2.5 text-sm text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#A5A5A0] mb-1.5">
              University / Institution
            </label>
            <input
              type="text"
              value={form.university || ''}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
              className="w-full bg-[#0B0B0B] border border-[#353535] px-3 py-2.5 text-sm text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#A5A5A0] mb-1.5">
              Experience Summary
            </label>
            <textarea
              rows={3}
              value={form.experience || ''}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              className="w-full bg-[#0B0B0B] border border-[#353535] p-3 text-sm text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#A5A5A0] mb-1.5">
              Resume Summary
            </label>
            <textarea
              rows={4}
              value={form.resumeSummary || ''}
              onChange={(e) => setForm({ ...form, resumeSummary: e.target.value })}
              className="w-full bg-[#0B0B0B] border border-[#353535] p-3 text-sm text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
            />
          </div>
        </section>

        <section className="lg:col-span-6 space-y-6">
          <div className="border border-[#353535] bg-[#151515] p-6 space-y-5">
            <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#D7FF00] border-b border-[#353535] pb-3">
              02 / Technical Skills &amp; Languages
            </h3>

            <div className="space-y-2">
              <label className="block font-mono text-[10px] uppercase text-[#A5A5A0]">
                Technical Skills
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag('technicalSkills', skillInput, setSkillInput);
                    }
                  }}
                  placeholder="Add skill (e.g. CUDA, RAG)"
                  className="flex-1 bg-[#0B0B0B] border border-[#353535] px-3 py-2 text-xs text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => addTag('technicalSkills', skillInput, setSkillInput)}
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(form.technicalSkills || []).map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#353535] bg-[#0B0B0B] font-mono text-xs text-[#F4F2EB]"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeTag('technicalSkills', skill)}
                      className="text-[#A5A5A0] hover:text-[#ff6b6b] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-mono text-[10px] uppercase text-[#A5A5A0]">
                Programming Languages
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={langInput}
                  onChange={(e) => setLangInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag('programmingLanguages', langInput, setLangInput);
                    }
                  }}
                  placeholder="Add language (e.g. Python, Rust)"
                  className="flex-1 bg-[#0B0B0B] border border-[#353535] px-3 py-2 text-xs text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => addTag('programmingLanguages', langInput, setLangInput)}
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(form.programmingLanguages || []).map((lang) => (
                  <span
                    key={lang}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#D7FF00]/40 bg-[#0B0B0B] font-mono text-xs text-[#D7FF00]"
                  >
                    {lang}
                    <button
                      type="button"
                      onClick={() => removeTag('programmingLanguages', lang)}
                      className="text-[#A5A5A0] hover:text-[#ff6b6b] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-mono text-[10px] uppercase text-[#A5A5A0]">
                Career Interests
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={interestInput}
                  onChange={(e) => setInterestInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag('careerInterests', interestInput, setInterestInput);
                    }
                  }}
                  placeholder="Add target role"
                  className="flex-1 bg-[#0B0B0B] border border-[#353535] px-3 py-2 text-xs text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => addTag('careerInterests', interestInput, setInterestInput)}
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(form.careerInterests || []).map((role) => (
                  <span
                    key={role}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#353535] bg-[#0B0B0B] font-mono text-xs text-[#F4F2EB]"
                  >
                    {role}
                    <button
                      type="button"
                      onClick={() => removeTag('careerInterests', role)}
                      className="text-[#A5A5A0] hover:text-[#ff6b6b] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block font-mono text-[10px] uppercase text-[#A5A5A0]">
                Preferred Locations
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag('preferredLocations', locationInput, setLocationInput);
                    }
                  }}
                  placeholder="Add city or Remote"
                  className="flex-1 bg-[#0B0B0B] border border-[#353535] px-3 py-2 text-xs text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => addTag('preferredLocations', locationInput, setLocationInput)}
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(form.preferredLocations || []).map((loc) => (
                  <span
                    key={loc}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#353535] bg-[#0B0B0B] font-mono text-xs text-[#A5A5A0]"
                  >
                    {loc}
                    <button
                      type="button"
                      onClick={() => removeTag('preferredLocations', loc)}
                      className="text-[#A5A5A0] hover:text-[#ff6b6b] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="border border-[#353535] bg-[#151515] p-6 space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#D7FF00] border-b border-[#353535] pb-3">
              03 / Featured Projects
            </h3>

            <div className="space-y-2.5">
              {(form.projects || []).map((proj, idx) => (
                <div
                  key={`${proj.name}-${idx}`}
                  className="border border-[#353535] bg-[#0B0B0B] p-3.5 flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="font-display text-sm uppercase text-[#F4F2EB] inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#D7FF00]" />
                      {proj.name}
                    </p>
                    <p className="text-xs text-[#A5A5A0] mt-1">{proj.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeProject(idx)}
                    className="text-[#A5A5A0] hover:text-[#ff6b6b] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#353535] space-y-2.5">
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="New project name"
                className="w-full bg-[#0B0B0B] border border-[#353535] px-3 py-2 text-xs text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
              />
              <input
                type="text"
                value={projectSummary}
                onChange={(e) => setProjectSummary(e.target.value)}
                placeholder="One-line technical impact summary"
                className="w-full bg-[#0B0B0B] border border-[#353535] px-3 py-2 text-xs text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
              />
              <Button variant="secondary" size="sm" onClick={addProject}>
                <Plus className="w-3.5 h-3.5" />
                Add Project
              </Button>
            </div>
          </div>
        </section>
      </div>
    </form>
  );
}
