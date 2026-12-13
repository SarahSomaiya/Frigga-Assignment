import { useState, useEffect } from 'react';
import { Server, RefreshCw } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../context/ToastContext';
import apiClient from '../../services/apiClient';
import { OUTREACH_PURPOSES, OUTREACH_TONES } from '../../constants/outreachOptions';
import { Button } from '../../components/common/Button';

export function SettingsPage() {
  const { settings, setSettings, refreshWorkspace } = useAppState();
  const { addToast } = useToast();
  const [health, setHealth] = useState(null);
  const [checking, setChecking] = useState(false);

  const checkBackendHealth = async () => {
    setChecking(true);
    try {
      const res = await apiClient.get('/health');
      setHealth(res.data.data);
    } catch {
      setHealth({ offline: true });
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkBackendHealth();
  }, []);

  const toggleSetting = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
    addToast({
      title: 'Workspace preference updated',
      type: 'success',
    });
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div className="border-b border-[#353535] pb-4 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
            Workspace Preferences &amp; Backend Integration Status
          </p>
          <h2 className="font-display font-light text-2xl uppercase tracking-tight text-[#F4F2EB] mt-1">
            Settings
          </h2>
        </div>
        <Button variant="secondary" size="sm" onClick={refreshWorkspace}>
          <RefreshCw className="w-3.5 h-3.5" />
          Sync Workspace
        </Button>
      </div>

      <section className="border border-[#353535] bg-[#151515] p-6 space-y-5">
        <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#D7FF00] border-b border-[#353535] pb-3">
          01 / Interface &amp; Outreach Defaults
        </h3>

        <div className="flex items-center justify-between gap-4 py-2">
          <div>
            <p className="text-sm text-[#F4F2EB]">Compact Startup Database Table</p>
            <p className="text-xs text-[#A5A5A0]">
              Reduces vertical row padding inside the Startup Database view.
            </p>
          </div>
          <button
            type="button"
            onClick={() => toggleSetting('compactTables')}
            className={`px-3.5 py-1.5 border font-mono text-xs uppercase cursor-pointer ${
              settings.compactTables
                ? 'border-[#D7FF00] bg-[#D7FF00] text-[#0B0B0B] font-medium'
                : 'border-[#353535] bg-[#0B0B0B] text-[#A5A5A0]'
            }`}
          >
            {settings.compactTables ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#353535]">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#A5A5A0] mb-1.5">
              Default Outreach Purpose
            </label>
            <select
              value={settings.defaultOutreachPurpose}
              onChange={(e) => {
                setSettings((prev) => ({ ...prev, defaultOutreachPurpose: e.target.value }));
                addToast({ title: 'Default purpose updated', type: 'success' });
              }}
              className="w-full bg-[#0B0B0B] border border-[#353535] px-3 py-2.5 font-mono text-xs text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
            >
              {OUTREACH_PURPOSES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#A5A5A0] mb-1.5">
              Default Outreach Tone
            </label>
            <select
              value={settings.defaultOutreachTone}
              onChange={(e) => {
                setSettings((prev) => ({ ...prev, defaultOutreachTone: e.target.value }));
                addToast({ title: 'Default tone updated', type: 'success' });
              }}
              className="w-full bg-[#0B0B0B] border border-[#353535] px-3 py-2.5 font-mono text-xs text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
            >
              {OUTREACH_TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="border border-[#353535] bg-[#151515] p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#353535] pb-3">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-[#D7FF00]" />
            <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#D7FF00]">
              02 / Backend Service Health
            </h3>
          </div>
          <Button variant="outline" size="xs" onClick={checkBackendHealth} disabled={checking}>
            {checking ? 'Checking...' : 'Re-check'}
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
          <div className="border border-[#353535] bg-[#0B0B0B] p-3.5">
            <p className="text-[#F4F2EB]">Express API Server</p>
            <p className="text-[10px] uppercase text-[#D7FF00] mt-1">
              {health?.offline ? 'Unreachable' : health ? `Online (${health.environment})` : 'Checking...'}
            </p>
          </div>
          <div className="border border-[#353535] bg-[#0B0B0B] p-3.5">
            <p className="text-[#F4F2EB]">Tavily Discovery API Key</p>
            <p className="text-[10px] uppercase text-[#D7FF00] mt-1">
              {health?.offline
                ? 'Unavailable'
                : health?.integrations?.tavilyConfigured
                ? 'Configured'
                : 'Not Configured in server/.env'}
            </p>
          </div>
          <div className="border border-[#353535] bg-[#0B0B0B] p-3.5">
            <p className="text-[#F4F2EB]">Gemini Outreach API Key</p>
            <p className="text-[10px] uppercase text-[#D7FF00] mt-1">
              {health?.offline
                ? 'Unavailable'
                : health?.integrations?.geminiConfigured
                ? 'Configured'
                : 'Not Configured in server/.env'}
            </p>
          </div>
          <div className="border border-[#353535] bg-[#0B0B0B] p-3.5">
            <p className="text-[#F4F2EB]">Playwright Enrichment</p>
            <p className="text-[10px] uppercase text-[#D7FF00] mt-1">
              SSRF-Guarded Public Chromium Runner
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
