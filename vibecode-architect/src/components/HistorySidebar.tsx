"use client";

import { FilePenLine, Plus, RotateCcw, Trash2 } from "lucide-react";
import type { Blueprint } from "@/types/blueprint";
import { btnGhost, btnPrimary, cx } from "./ui";

interface HistorySidebarProps {
  items: Blueprint[];
  activeId: string | null;
  onNew: () => void;
  onOpen: (blueprint: Blueprint) => void;
  onEditInput: (blueprint: Blueprint) => void;
  onDelete: (blueprint: Blueprint) => void;
}

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });

export function HistorySidebar({ items, activeId, onNew, onOpen, onEditInput, onDelete }: HistorySidebarProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Lịch sử dự án</h2>
        <button type="button" className={cx(btnPrimary, "px-2.5 py-1 text-xs")} onClick={onNew}>
          <Plus size={14} aria-hidden /> Mới
        </button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-md border border-dashed border-zinc-300 p-4 text-center text-xs text-zinc-500 dark:border-zinc-700">
          Chưa có bộ khung nào. Các bộ khung đã tạo sẽ được lưu tại đây trên trình duyệt này.
        </p>
      ) : (
        <ul className="space-y-2 overflow-y-auto" aria-label="Danh sách bộ khung đã tạo">
          {items.map((bp) => {
            const active = bp.id === activeId;
            return (
              <li
                key={bp.id}
                className={cx(
                  "rounded-lg border p-3 transition",
                  active
                    ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                    : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700",
                )}
              >
                <button type="button" className="block w-full text-left" onClick={() => onOpen(bp)}>
                  <span className="block truncate text-sm font-medium">{bp.input.projectName}</span>
                  <span className="mt-0.5 block text-xs text-zinc-500">
                    {formatDate(bp.updatedAt)} · {bp.mode === "ai" ? "AI Enhanced" : "Offline"}
                  </span>
                </button>
                <div className="mt-2 flex items-center gap-1">
                  <button type="button" className={cx(btnGhost, "px-1.5 py-1 text-xs")} onClick={() => onEditInput(bp)} title="Nạp lại thông tin vào Wizard">
                    <FilePenLine size={13} aria-hidden /> Sửa thông tin
                  </button>
                  <button type="button" className={cx(btnGhost, "px-1.5 py-1 text-xs")} onClick={() => onOpen(bp)} title="Mở bộ khung">
                    <RotateCcw size={13} aria-hidden /> Mở
                  </button>
                  <button
                    type="button"
                    className={cx(btnGhost, "ml-auto px-1.5 py-1 text-xs text-rose-600 dark:text-rose-400")}
                    onClick={() => onDelete(bp)}
                    aria-label={`Xóa ${bp.input.projectName}`}
                  >
                    <Trash2 size={13} aria-hidden />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
