"use client";

import { AlertTriangle, Archive, CheckSquare, Download, FileText, Pencil, Square, Eye } from "lucide-react";
import { useMemo, useState } from "react";
import { CopyButton } from "./CopyButton";
import { MarkdownView } from "./MarkdownView";
import { buildChecklist } from "@/lib/checklist";
import { CURSOR_RULES_FILENAME, DOC_FILENAMES } from "@/lib/constants";
import { downloadText } from "@/lib/export";
import type { Blueprint, DocId } from "@/types/blueprint";
import { DOC_IDS } from "@/types/blueprint";
import { btnGhost, btnPrimary, btnSecondary, cardClass, cx } from "./ui";

export type TabId = DocId | "checklist";

const TABS: Array<{ id: TabId; label: string }> = [
  ...DOC_IDS.map((id) => ({ id, label: DOC_FILENAMES[id].label })),
  { id: "checklist" as TabId, label: "Checklist sẵn sàng" },
];

interface PreviewPanelProps {
  blueprint: Blueprint | null;
  tab: TabId;
  onTabChange: (tab: TabId) => void;
  onDocChange: (id: DocId, content: string) => void;
  onDownloadZip: () => void;
  checked: Record<string, boolean>;
  onToggleCheck: (id: string) => void;
  zipBusy: boolean;
}

export function PreviewPanel({
  blueprint,
  tab,
  onTabChange,
  onDocChange,
  onDownloadZip,
  checked,
  onToggleCheck,
  zipBusy,
}: PreviewPanelProps) {
  const [editing, setEditing] = useState(false);

  const checklist = useMemo(
    () => (blueprint ? buildChecklist(blueprint.input) : []),
    [blueprint],
  );

  if (!blueprint) {
    return (
      <div className={cx(cardClass, "flex h-full min-h-[420px] flex-col items-center justify-center gap-3 p-8 text-center")}>
        <FileText size={36} className="text-zinc-400" aria-hidden />
        <h2 className="text-lg font-semibold">Chưa có bộ khung nào</h2>
        <p className="max-w-sm text-sm text-zinc-500">
          Điền thông tin ở cột bên trái và bấm <strong>Tạo Bộ Khung Chuẩn</strong>. Sáu tài liệu liên kết sẽ hiện tại đây để xem trước, chỉnh sửa, sao chép và tải xuống.
        </p>
      </div>
    );
  }

  const activeDoc = blueprint.documents.find((d) => d.id === tab);
  const requiredItems = checklist.filter((c) => c.required);
  const requiredDone = requiredItems.filter((c) => checked[c.id]).length;

  const changeTab = (next: TabId) => {
    setEditing(false);
    onTabChange(next);
  };

  return (
    <div className="flex min-h-full flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-xl font-semibold tracking-tight">{blueprint.input.projectName}</h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            {blueprint.mode === "ai" ? "Chế độ AI Enhanced" : "Chế độ Offline"} · Cập nhật {new Date(blueprint.updatedAt).toLocaleString("vi-VN")}
          </p>
        </div>
        <button type="button" className={btnPrimary} onClick={onDownloadZip} disabled={zipBusy}>
          <Archive size={16} aria-hidden /> {zipBusy ? "Đang nén…" : "Tải toàn bộ (.zip)"}
        </button>
      </div>

      {blueprint.notice && (
        <div role="status" className="flex gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden />
          <span>{blueprint.notice}</span>
        </div>
      )}

      <div role="tablist" aria-label="Tài liệu của bộ khung" className="flex gap-1 overflow-x-auto border-b border-zinc-200 pb-px dark:border-zinc-800">
        {TABS.map((t) => {
          const selected = t.id === tab;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => changeTab(t.id)}
              className={cx(
                "whitespace-nowrap rounded-t-md border-b-2 px-3 py-2 text-sm transition",
                selected
                  ? "border-indigo-600 font-semibold text-indigo-700 dark:border-indigo-400 dark:text-indigo-300"
                  : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200",
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "checklist" && (
        <section role="tabpanel" className={cx(cardClass, "p-5")}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Việc cần chuẩn bị trước khi code</h3>
            <span className="text-xs text-zinc-500">
              Bắt buộc: {requiredDone}/{requiredItems.length}
            </span>
          </div>
          <ul className="space-y-3">
            {checklist.map((item) => {
              const done = Boolean(checked[item.id]);
              return (
                <li key={item.id}>
                  <button type="button" className="flex w-full items-start gap-3 rounded-md p-2 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800/60" onClick={() => onToggleCheck(item.id)} aria-pressed={done}>
                    {done ? <CheckSquare size={18} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden /> : <Square size={18} className="mt-0.5 shrink-0 text-zinc-400" aria-hidden />}
                    <span>
                      <span className={cx("block text-sm font-medium", done && "line-through opacity-60")}>
                        {item.label}
                        {item.required && <span className="ml-2 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">Bắt buộc</span>}
                      </span>
                      <span className="block text-xs text-zinc-500">{item.hint}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {tab === "roadmap" && (
        <section role="tabpanel" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-zinc-500">Mỗi Phase là một khối lệnh độc lập. Chỉ chuyển Phase khi Phase trước đã đạt typecheck và build.</p>
            <div className="flex gap-2">
              <CopyButton text={blueprint.documents.find((d) => d.id === "roadmap")?.content ?? ""} label="Copy toàn bộ tài liệu" />
              <button type="button" className={btnSecondary} onClick={() => downloadText(blueprint.documents.find((d) => d.id === "roadmap")?.content ?? "", DOC_FILENAMES.roadmap.filename)}>
                <Download size={14} aria-hidden /> .md
              </button>
            </div>
          </div>
          {blueprint.phases.map((phase) => (
            <article key={phase.index} className={cx(cardClass, "p-4")}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">
                  <span className="mr-2 rounded bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">Phase {phase.index}</span>
                  {phase.title}
                </h3>
                <CopyButton text={phase.prompt} label="Copy prompt" />
              </div>
              <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-md border border-zinc-200 bg-zinc-100 p-3 font-mono text-xs leading-relaxed dark:border-zinc-800 dark:bg-zinc-950">{phase.prompt}</pre>
            </article>
          ))}
        </section>
      )}

      {activeDoc && tab !== "roadmap" && (
        <section role="tabpanel" className="flex min-h-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <code className="rounded bg-zinc-200/70 px-2 py-1 text-xs dark:bg-zinc-800">{activeDoc.filename}</code>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnGhost} onClick={() => setEditing((v) => !v)}>
                {editing ? <><Eye size={14} aria-hidden /> Xem</> : <><Pencil size={14} aria-hidden /> Chỉnh sửa</>}
              </button>
              <CopyButton text={activeDoc.content} label="Copy" />
              <button type="button" className={cx(btnSecondary, "px-2.5 py-1.5 text-xs")} onClick={() => downloadText(activeDoc.content, activeDoc.filename)}>
                <Download size={14} aria-hidden /> Tải .md
              </button>
              {activeDoc.id === "rules" && (
                <button type="button" className={cx(btnSecondary, "px-2.5 py-1.5 text-xs")} onClick={() => downloadText(activeDoc.content, CURSOR_RULES_FILENAME)}>
                  <Download size={14} aria-hidden /> Tải .cursorrules
                </button>
              )}
            </div>
          </div>

          {editing ? (
            <textarea
              aria-label={`Chỉnh sửa ${activeDoc.filename}`}
              className="min-h-[520px] w-full flex-1 rounded-xl border border-zinc-300 bg-white p-4 font-mono text-[13px] leading-relaxed text-zinc-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              value={activeDoc.content}
              onChange={(e) => onDocChange(activeDoc.id, e.target.value)}
              spellCheck={false}
            />
          ) : (
            <div className={cx(cardClass, "p-6")}>
              <MarkdownView content={activeDoc.content} />
            </div>
          )}
        </section>
      )}
    </div>
  );
}
