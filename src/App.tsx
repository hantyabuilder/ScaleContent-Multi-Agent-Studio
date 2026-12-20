import { useEffect, useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import {
  AGENT_DEFINITIONS,
  EXAMPLE_BRIEFS,
  type AgentKey,
  type CampaignBrief,
  type CopywriterOutput,
  type EditorOutput,
  type PipelineOutputs,
  type PipelineStatusMap,
  type SavedCampaign,
  type StrategistOutput,
  type VisualDirectorOutput,
  type WriterOutput,
} from './types';
import { TopBar } from './components/TopBar';
import { PipelineStepper } from './components/PipelineStepper';
import { BriefPanel } from './components/BriefPanel';
import { AgentStateView } from './components/AgentStateView';
import { StrategistView } from './components/views/StrategistView';
import { WriterView } from './components/views/WriterView';
import { CopywriterView } from './components/views/CopywriterView';
import { VisualDirectorView } from './components/views/VisualDirectorView';
import { EditorView } from './components/views/EditorView';
import { HistoryDrawer } from './components/HistoryDrawer';
import {
  buildCampaignExportText,
  slugifyFilename,
  triggerDownload,
} from './utils/exportCampaign';

const HISTORY_STORAGE_KEY = 'scalecontent_history_v1';

const INITIAL_BRIEF: CampaignBrief = {
  topic: '',
  targetAudience: '',
  goal: 'Lead Generation',
  brandVoice: 'Santai & Persuasif',
  productNotes: '',
};

const INITIAL_OUTPUTS: PipelineOutputs = {
  strategist: null,
  writer: null,
  copywriter: null,
  visual: null,
  editor: null,
};

function createIdleStatuses(): PipelineStatusMap {
  return {
    strategist: { status: 'idle', durationMs: null, error: null },
    writer: { status: 'idle', durationMs: null, error: null },
    copywriter: { status: 'idle', durationMs: null, error: null },
    visual: { status: 'idle', durationMs: null, error: null },
    editor: { status: 'idle', durationMs: null, error: null },
  };
}

function loadHistory(): SavedCampaign[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function callAgentEndpoint<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof payload?.error === 'string' && payload.error
        ? payload.error
        : `Permintaan gagal (status ${response.status}).`,
    );
  }
  if (!payload?.data) {
    throw new Error('Respons server tidak memuat data hasil agen.');
  }
  return payload.data as T;
}

export default function App() {
  const [brief, setBrief] = useState<CampaignBrief>(INITIAL_BRIEF);
  const [outputs, setOutputs] = useState<PipelineOutputs>(INITIAL_OUTPUTS);
  const [statuses, setStatuses] = useState<PipelineStatusMap>(createIdleStatuses);
  const [activeTab, setActiveTab] = useState<AgentKey>('strategist');
  const [isRunning, setIsRunning] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedCampaign[]>(() => loadHistory());
  const [historyOpen, setHistoryOpen] = useState(false);

  const userManuallyPickedTabRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 20)));
    } catch {
      // Ignore storage quota issues
    }
  }, [history]);

  const hasAnyOutput = useMemo(
    () => Boolean(outputs.strategist || outputs.writer || outputs.copywriter || outputs.visual || outputs.editor),
    [outputs],
  );

  const totalDurationMs = useMemo(() => {
    const vals = AGENT_DEFINITIONS.map((a) => statuses[a.key].durationMs).filter(
      (v): v is number => v !== null,
    );
    if (vals.length === 0) return null;
    return vals.reduce((acc, n) => acc + n, 0);
  }, [statuses]);

  function saveCampaignToHistory(currentBrief: CampaignBrief, finalOutputs: PipelineOutputs) {
    const entry: SavedCampaign = {
      id: `cmp_${Date.now()}`,
      createdAt: new Date().toISOString(),
      brief: { ...currentBrief },
      outputs: finalOutputs,
      readinessScore: finalOutputs.editor?.readinessScore ?? null,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 20));
  }

  function updateStep(key: AgentKey, patch: Partial<PipelineStatusMap[AgentKey]>) {
    setStatuses((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  }

  function canRetryAgent(key: AgentKey): boolean {
    if (isRunning) return false;
    if (key === 'strategist') return Boolean(brief.topic.trim() && brief.targetAudience.trim());
    if (key === 'writer') return Boolean(outputs.strategist);
    if (key === 'copywriter') return Boolean(outputs.strategist && outputs.writer);
    if (key === 'visual') return Boolean(outputs.strategist && outputs.writer && outputs.copywriter);
    if (key === 'editor') return Boolean(outputs.writer && outputs.copywriter && outputs.visual);
    return false;
  }

  async function runSingleAgent(key: AgentKey) {
    if (!canRetryAgent(key)) return;
    setIsRunning(true);
    setFormError(null);
    updateStep(key, { status: 'running', error: null, durationMs: null });
    const startedAt = performance.now();

    try {
      let nextOutputs = { ...outputs };

      if (key === 'strategist') {
        const data = await callAgentEndpoint<StrategistOutput>('/api/agents/strategist', { brief });
        nextOutputs = { ...nextOutputs, strategist: data };
      } else if (key === 'writer') {
        const data = await callAgentEndpoint<WriterOutput>('/api/agents/writer', {
          brief,
          strategist: outputs.strategist,
        });
        nextOutputs = { ...nextOutputs, writer: data };
      } else if (key === 'copywriter') {
        const data = await callAgentEndpoint<CopywriterOutput>('/api/agents/copywriter', {
          brief,
          strategist: outputs.strategist,
          writer: outputs.writer,
        });
        nextOutputs = { ...nextOutputs, copywriter: data };
      } else if (key === 'visual') {
        const data = await callAgentEndpoint<VisualDirectorOutput>('/api/agents/visual', {
          brief,
          strategist: outputs.strategist,
          writer: outputs.writer,
          copywriter: outputs.copywriter,
        });
        nextOutputs = { ...nextOutputs, visual: data };
      } else if (key === 'editor') {
        const data = await callAgentEndpoint<EditorOutput>('/api/agents/editor', {
          brief,
          writer: outputs.writer,
          copywriter: outputs.copywriter,
          visual: outputs.visual,
        });
        nextOutputs = { ...nextOutputs, editor: data };
      }

      setOutputs(nextOutputs);
      updateStep(key, {
        status: 'completed',
        durationMs: Math.round(performance.now() - startedAt),
        error: null,
      });

      if (nextOutputs.editor) {
        saveCampaignToHistory(brief, nextOutputs);
      }
    } catch (error) {
      updateStep(key, {
        status: 'error',
        durationMs: Math.round(performance.now() - startedAt),
        error: error instanceof Error ? error.message : 'Gagal menjalankan agen.',
      });
    } finally {
      setIsRunning(false);
    }
  }

  async function runFullPipeline(overrideBrief?: CampaignBrief) {
    const activeBrief = overrideBrief ?? brief;
    if (!activeBrief.topic.trim() || !activeBrief.targetAudience.trim()) {
      setFormError('Mohon isi Topik Utama dan Target Audiens Spesifik terlebih dahulu.');
      return;
    }

    setFormError(null);
    setIsRunning(true);
    setOutputs(INITIAL_OUTPUTS);
    setStatuses(createIdleStatuses());
    userManuallyPickedTabRef.current = false;
    setActiveTab('strategist');

    const collected: PipelineOutputs = {
      strategist: null,
      writer: null,
      copywriter: null,
      visual: null,
      editor: null,
    };

    const runStep = async <T,>(
      key: AgentKey,
      url: string,
      payload: Record<string, unknown>,
    ): Promise<T | null> => {
      updateStep(key, { status: 'running', error: null, durationMs: null });
      if (!userManuallyPickedTabRef.current) {
        setActiveTab(key);
      }
      const start = performance.now();
      try {
        const result = await callAgentEndpoint<T>(url, payload);
        updateStep(key, {
          status: 'completed',
          durationMs: Math.round(performance.now() - start),
          error: null,
        });
        return result;
      } catch (err) {
        updateStep(key, {
          status: 'error',
          durationMs: Math.round(performance.now() - start),
          error: err instanceof Error ? err.message : 'Terjadi kesalahan pada agen ini.',
        });
        return null;
      }
    };

    try {
      const strategist = await runStep<StrategistOutput>('strategist', '/api/agents/strategist', {
        brief: activeBrief,
      });
      if (!strategist) return;
      collected.strategist = strategist;
      setOutputs({ ...collected });

      const writer = await runStep<WriterOutput>('writer', '/api/agents/writer', {
        brief: activeBrief,
        strategist,
      });
      if (!writer) return;
      collected.writer = writer;
      setOutputs({ ...collected });

      const copywriter = await runStep<CopywriterOutput>('copywriter', '/api/agents/copywriter', {
        brief: activeBrief,
        strategist,
        writer,
      });
      if (!copywriter) return;
      collected.copywriter = copywriter;
      setOutputs({ ...collected });

      const visual = await runStep<VisualDirectorOutput>('visual', '/api/agents/visual', {
        brief: activeBrief,
        strategist,
        writer,
        copywriter,
      });
      if (!visual) return;
      collected.visual = visual;
      setOutputs({ ...collected });

      const editor = await runStep<EditorOutput>('editor', '/api/agents/editor', {
        brief: activeBrief,
        writer,
        copywriter,
        visual,
      });
      if (!editor) return;
      collected.editor = editor;
      setOutputs({ ...collected });

      saveCampaignToHistory(activeBrief, collected);
    } finally {
      setIsRunning(false);
    }
  }

  function handleSelectTab(tab: AgentKey) {
    userManuallyPickedTabRef.current = true;
    setActiveTab(tab);
  }

  function handleReset() {
    setOutputs(INITIAL_OUTPUTS);
    setStatuses(createIdleStatuses());
    setFormError(null);
    setActiveTab('strategist');
  }

  function handleExport(format: 'md' | 'txt') {
    if (!hasAnyOutput) return;
    const content = buildCampaignExportText(brief, outputs, format);
    const base = slugifyFilename(brief.topic || 'paket-kampanye');
    const mime = format === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8';
    triggerDownload(content, `${base}-scalecontent.${format}`, mime);
  }

  function handleLoadSavedCampaign(campaign: SavedCampaign) {
    setBrief(campaign.brief);
    setOutputs(campaign.outputs);
    setFormError(null);
    const nextStatuses = createIdleStatuses();
    for (const agent of AGENT_DEFINITIONS) {
      if (campaign.outputs[agent.key]) {
        nextStatuses[agent.key] = { status: 'completed', durationMs: null, error: null };
      }
    }
    setStatuses(nextStatuses);
    setActiveTab(campaign.outputs.editor ? 'editor' : 'strategist');
  }

  function handleDeleteCampaign(id: string) {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }

  function handleQuickLoadExample() {
    const sample = EXAMPLE_BRIEFS[0].brief;
    setBrief(sample);
    void runFullPipeline(sample);
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F6F8FA]">
      <TopBar
        hasAnyOutput={hasAnyOutput}
        historyCount={history.length}
        onOpenHistory={() => setHistoryOpen(true)}
        onExportMarkdown={() => handleExport('md')}
        onExportText={() => handleExport('txt')}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Compact Studio Intro */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#111827] text-balance">
              ScaleContent Multi-Agent Studio
            </h1>
            <p className="text-sm text-[#475569] mt-1 max-w-2xl leading-relaxed">
              Ubah satu brief kampanye menjadi strategi SEO, artikel pilar, iklan multi-kanal, prompt visual, dan laporan audit konversi secara terpadu.
            </p>
          </div>
          {hasAnyOutput && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleExport('txt')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#CBD5E1] bg-white text-[#1E293B] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Ekspor .txt</span>
              </button>
              <button
                type="button"
                onClick={() => handleExport('md')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#1D4ED8]/30 bg-[#EFF6FF] text-[#1E3A8A] hover:bg-[#DBEAFE] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Ekspor .md</span>
              </button>
            </div>
          )}
        </div>

        {/* 5-Stage Production Pipeline Stepper */}
        <PipelineStepper
          statuses={statuses}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          totalDurationMs={totalDurationMs}
        />

        {/* Two-Column Studio Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Panel: Campaign Brief */}
          <div className="lg:col-span-4 xl:col-span-3">
            <BriefPanel
              brief={brief}
              onChange={(next) => {
                setBrief(next);
                if (formError) setFormError(null);
              }}
              onRunPipeline={() => void runFullPipeline()}
              onReset={handleReset}
              isRunning={isRunning}
              hasAnyOutput={hasAnyOutput}
              formError={formError}
            />
          </div>

          {/* Right Panel: Multi-Format Results Dashboard */}
          <div className="lg:col-span-8 xl:col-span-9 min-w-0 space-y-4">
            {/* Tab Navigation Bar */}
            <nav
              aria-label="Navigasi Hasil Multi-Agent"
              className="bg-white border border-[#E2E7EE] rounded-xl px-2 pt-2 overflow-x-auto thin-scroll"
            >
              <div className="flex items-center gap-1 min-w-max">
                {AGENT_DEFINITIONS.map((agent) => {
                  const isActive = activeTab === agent.key;
                  const state = statuses[agent.key];
                  return (
                    <button
                      key={agent.key}
                      type="button"
                      onClick={() => handleSelectTab(agent.key)}
                      className={`relative px-3.5 py-2.5 text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer rounded-t-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/40 ${
                        isActive
                          ? 'text-[#1D4ED8] bg-[#F8FAFF]'
                          : 'text-[#475569] hover:text-[#111827] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <span className="font-mono text-[11px] mr-1.5 opacity-70 tabular-nums">
                        {agent.number}
                      </span>
                      <span>{agent.tabLabel}</span>
                      {state.status === 'completed' && (
                        <span className="ml-1.5 font-mono text-[10px] text-[#15803D]">✓</span>
                      )}
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#1D4ED8]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Active Tab Panel */}
            <div>
              {activeTab === 'strategist' &&
                (outputs.strategist ? (
                  <StrategistView
                    data={outputs.strategist}
                    isBusy={isRunning}
                    onRegenerate={() => void runSingleAgent('strategist')}
                  />
                ) : (
                  <AgentStateView
                    agentKey="strategist"
                    stepState={statuses.strategist}
                    canRetry={canRetryAgent('strategist')}
                    onRetry={() => void runSingleAgent('strategist')}
                    onLoadExample={!isRunning ? handleQuickLoadExample : undefined}
                  />
                ))}

              {activeTab === 'writer' &&
                (outputs.writer ? (
                  <WriterView
                    data={outputs.writer}
                    isBusy={isRunning}
                    onRegenerate={() => void runSingleAgent('writer')}
                  />
                ) : (
                  <AgentStateView
                    agentKey="writer"
                    stepState={statuses.writer}
                    canRetry={canRetryAgent('writer')}
                    onRetry={() => void runSingleAgent('writer')}
                  />
                ))}

              {activeTab === 'copywriter' &&
                (outputs.copywriter ? (
                  <CopywriterView
                    data={outputs.copywriter}
                    isBusy={isRunning}
                    onRegenerate={() => void runSingleAgent('copywriter')}
                  />
                ) : (
                  <AgentStateView
                    agentKey="copywriter"
                    stepState={statuses.copywriter}
                    canRetry={canRetryAgent('copywriter')}
                    onRetry={() => void runSingleAgent('copywriter')}
                  />
                ))}

              {activeTab === 'visual' &&
                (outputs.visual ? (
                  <VisualDirectorView
                    data={outputs.visual}
                    isBusy={isRunning}
                    onRegenerate={() => void runSingleAgent('visual')}
                  />
                ) : (
                  <AgentStateView
                    agentKey="visual"
                    stepState={statuses.visual}
                    canRetry={canRetryAgent('visual')}
                    onRetry={() => void runSingleAgent('visual')}
                  />
                ))}

              {activeTab === 'editor' &&
                (outputs.editor ? (
                  <EditorView
                    data={outputs.editor}
                    isBusy={isRunning}
                    onRegenerate={() => void runSingleAgent('editor')}
                  />
                ) : (
                  <AgentStateView
                    agentKey="editor"
                    stepState={statuses.editor}
                    canRetry={canRetryAgent('editor')}
                    onRetry={() => void runSingleAgent('editor')}
                  />
                ))}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E2E7EE] bg-white mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>ScaleContent Multi-Agent Studio</span>
          <span>5 Agen Spesialis Terpadu · Ekspor Markdown &amp; Teks</span>
        </div>
      </footer>

      <HistoryDrawer
        open={historyOpen}
        campaigns={history}
        onClose={() => setHistoryOpen(false)}
        onSelect={handleLoadSavedCampaign}
        onDelete={handleDeleteCampaign}
      />
    </div>
  );
}
