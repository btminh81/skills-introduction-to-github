"use client";

import { Menu, Settings2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { HistorySidebar } from "@/components/HistorySidebar";
import { PreviewPanel, type TabId } from "@/components/PreviewPanel";
import { SettingsDialog } from "@/components/SettingsDialog";
import { ThemeToggle } from "@/components/ThemeToggle";
import { WizardForm } from "@/components/WizardForm";
import { APP_NAME } from "@/lib/constants";
import { generateBlueprint } from "@/lib/engine";
import { buildBlueprintZip, downloadBlob, safeFileBase } from "@/lib/export";
import {
  deleteBlueprint,
  loadAiConfig,
  loadHistory,
  saveAiConfig,
  saveBlueprint,
} from "@/lib/storage";
import { normalizeInput } from "@/lib/validation";
import type { AiConfig, Blueprint, BlueprintInput, DocId, GenerationMode } from "@/types/blueprint";
import { btnGhost, cx } from "@/components/ui";

const DEFAULT_INPUT: BlueprintInput = {
  projectName: "",
  idea: "",
  productType: "internal-app",
  targetAudience: "",
  complexity: 2,
  designVibe: "minimalist",
};

export default function HomePage() {
  const [history, setHistory] = useState<Blueprint[]>([]);
  const [current, setCurrent] = useState<Blueprint | null>(null);
  const [draft, setDraft] = useState<BlueprintInput>(DEFAULT_INPUT);
  const [mode, setMode] = useState<GenerationMode>("offline");
  const [aiConfig, setAiConfig] = useState<AiConfig | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [zipBusy, setZipBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("prd");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const skipNextSave = useRef(true);

  // Đọc dữ liệu đã lưu sau khi mount để tránh lệch khi render phía server.
  useEffect(() => {
    setHistory(loadHistory());
    setAiConfig(loadAiConfig());
    if (window.matchMedia("(max-width: 1023px)").matches) setSidebarOpen(false);
  }, []);

  // Tự động lưu mọi thay đổi của bộ khung hiện tại (kể cả chỉnh sửa tài liệu), có debounce.
  useEffect(() => {
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    if (!current) return;
    const timer = setTimeout(() => setHistory(saveBlueprint(current)), 400);
    return () => clearTimeout(timer);
  }, [current]);

  const openBlueprint = useCallback((bp: Blueprint) => {
    skipNextSave.current = true;
    setCurrent(bp);
    setTab("prd");
    setChecked({});
    setError(null);
  }, []);

  const handleGenerate = async () => {
    setError(null);
    if (mode === "ai" && !aiConfig) {
      setSettingsOpen(true);
      return;
    }
    setBusy(true);
    try {
      const normalized = normalizeInput(draft);
      const bp = await generateBlueprint(normalized, {
        mode,
        aiConfig: aiConfig ?? undefined,
      });
      skipNextSave.current = true;
      setCurrent(bp);
      setHistory(saveBlueprint(bp));
      setTab("prd");
      setChecked({});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi không xác định khi tạo bộ khung.");
    } finally {
      setBusy(false);
    }
  };

  const handleDocChange = (id: DocId, content: string) => {
    setCurrent((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        updatedAt: new Date().toISOString(),
        documents: prev.documents.map((d) => (d.id === id ? { ...d, content } : d)),
      };
    });
  };

  const handleDelete = (bp: Blueprint) => {
    if (!window.confirm(`Xóa bộ khung "${bp.input.projectName}" khỏi lịch sử trên trình duyệt này?`)) return;
    setHistory(deleteBlueprint(bp.id));
    if (current?.id === bp.id) setCurrent(null);
  };

  const handleEditInput = (bp: Blueprint) => {
    setDraft(bp.input);
    setMode(bp.mode);
    setError(null);
  };

  const handleNew = () => {
    skipNextSave.current = true;
    setCurrent(null);
    setDraft(DEFAULT_INPUT);
    setError(null);
  };

  const handleZip = async () => {
    if (!current) return;
    setZipBusy(true);
    try {
      const blob = await buildBlueprintZip(current);
      downloadBlob(blob, `${safeFileBase(current.input.projectName)}_vibe_blueprint.zip`);
    } catch {
      setError("Không thể nén file .zip. Hãy thử lại hoặc tải từng file .md.");
    } finally {
      setZipBusy(false);
    }
  };

  const handleSaveAi = (config: AiConfig) => {
    saveAiConfig(config);
    setAiConfig(config);
    setSettingsOpen(false);
    setMode("ai");
  };

  const handleClearAi = () => {
    saveAiConfig(null);
    setAiConfig(null);
    setMode("offline");
  };

  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-white/80 px-4 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="flex min-w-0 items-center gap-2">
          <button type="button" className={btnGhost} onClick={() => setSidebarOpen((v) => !v)} aria-label="Bật tắt lịch sử dự án" aria-expanded={sidebarOpen}>
            <Menu size={18} aria-hidden />
          </button>
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-xs font-bold text-white" aria-hidden>VA</span>
          <h1 className="truncate text-sm font-semibold tracking-tight">{APP_NAME}</h1>
          <span className="hidden text-xs text-zinc-500 md:inline">· Bộ khung Vibe Code chuẩn</span>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" className={btnGhost} onClick={() => setSettingsOpen(true)}>
            <Settings2 size={16} aria-hidden />
            <span className="hidden sm:inline">Cài đặt AI</span>
            {aiConfig && <span className="ml-1 rounded bg-emerald-100 px-1.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">ĐÃ LƯU KHÓA</span>}
          </button>
          <ThemeToggle />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside className={cx(sidebarOpen ? "flex" : "hidden", "w-full shrink-0 flex-col overflow-hidden border-b border-zinc-200 bg-zinc-100/60 dark:border-zinc-800 dark:bg-zinc-900/40 max-h-72 lg:max-h-none lg:w-72 lg:border-b-0 lg:border-r")}>
          <HistorySidebar
            items={history}
            activeId={current?.id ?? null}
            onNew={handleNew}
            onOpen={openBlueprint}
            onEditInput={handleEditInput}
            onDelete={handleDelete}
          />
        </aside>

        <main className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,38fr)_minmax(0,62fr)]">
          <section className="border-b border-zinc-200 p-5 lg:overflow-y-auto lg:border-b-0 lg:border-r dark:border-zinc-800" aria-label="Biểu mẫu nhập thông tin">
            {error && (
              <div role="alert" className="mb-4 rounded-md border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                {error}
              </div>
            )}
            <WizardForm
              draft={draft}
              onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
              mode={mode}
              onModeChange={setMode}
              aiProvider={aiConfig?.provider ?? null}
              busy={busy}
              onGenerate={handleGenerate}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          </section>

          <section className="p-5 lg:overflow-y-auto" aria-label="Khung xem trước bộ khung">
            <PreviewPanel
              blueprint={current}
              tab={tab}
              onTabChange={setTab}
              onDocChange={handleDocChange}
              onDownloadZip={handleZip}
              zipBusy={zipBusy}
              checked={checked}
              onToggleCheck={(id) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }))}
            />
          </section>
        </main>
      </div>

      <SettingsDialog
        open={settingsOpen}
        config={aiConfig}
        onSave={handleSaveAi}
        onClear={handleClearAi}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
