"use client";

import { KeyRound, Trash2, X } from "lucide-react";
import { useState } from "react";
import { AI_PROVIDER_OPTIONS } from "@/lib/constants";
import type { AiConfig, AiProvider } from "@/types/blueprint";
import { AI_PROVIDERS } from "@/types/blueprint";
import { btnGhost, btnPrimary, btnSecondary, inputClass, labelClass } from "./ui";

interface SettingsDialogProps {
  open: boolean;
  config: AiConfig | null;
  onSave: (config: AiConfig) => void;
  onClear: () => void;
  onClose: () => void;
}

export function SettingsDialog({ open, config, onSave, onClear, onClose }: SettingsDialogProps) {
  if (!open) return null;
  // Form được khởi tạo từ config khi mở; key={} ở nơi gọi đảm bảo làm mới mỗi lần mở.
  return <SettingsForm config={config} onSave={onSave} onClear={onClear} onClose={onClose} />;
}

function SettingsForm({
  config,
  onSave,
  onClear,
  onClose,
}: Omit<SettingsDialogProps, "open">) {
  const [provider, setProvider] = useState<AiProvider>(config?.provider ?? "anthropic");
  const [model, setModel] = useState(config?.model ?? AI_PROVIDER_OPTIONS.anthropic.defaultModel);
  const [apiKey, setApiKey] = useState(config?.apiKey ?? "");
  const [error, setError] = useState<string | null>(null);
  const meta = AI_PROVIDER_OPTIONS[provider];

  const submit = () => {
    if (apiKey.trim().length < 10) {
      setError("API Key có vẻ không hợp lệ. Kiểm tra lại nội dung đã dán.");
      return;
    }
    onSave({ provider, model, apiKey: apiKey.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="settings-title" className="text-lg font-semibold">Cài đặt chế độ AI Enhanced</h2>
            <p className="mt-1 text-sm text-zinc-500">Nhập API Key cá nhân để AI tùy biến bộ khung theo ngữ cảnh của bạn.</p>
          </div>
          <button type="button" className={btnGhost} onClick={onClose} aria-label="Đóng">
            <X size={18} aria-hidden />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className={labelClass} htmlFor="ai-provider">Nhà cung cấp</label>
            <select
              id="ai-provider"
              className={inputClass}
              value={provider}
              onChange={(e) => {
                const next = e.target.value as AiProvider;
                setProvider(next);
                setModel(AI_PROVIDER_OPTIONS[next].defaultModel);
              }}
            >
              {AI_PROVIDERS.map((p) => (
                <option key={p} value={p}>{AI_PROVIDER_OPTIONS[p].label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="ai-model">Mô hình</label>
            <select id="ai-model" className={inputClass} value={model} onChange={(e) => setModel(e.target.value)}>
              {meta.models.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="ai-key">API Key</label>
            <input
              id="ai-key"
              type="password"
              autoComplete="off"
              spellCheck={false}
              className={inputClass}
              placeholder={meta.keyHint}
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                setError(null);
              }}
            />
            {error && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error}</p>}
          </div>

          <div className="rounded-md border border-amber-300/60 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <p className="flex items-center gap-1.5 font-medium"><KeyRound size={14} aria-hidden /> Lưu ý về bảo mật</p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              <li>Khóa chỉ được lưu trong LocalStorage của trình duyệt này và gửi trực tiếp tới nhà cung cấp AI.</li>
              <li>Không dùng trên máy tính dùng chung. Đặt giới hạn chi tiêu trong tài khoản nhà cung cấp.</li>
              <li>Nếu chưa muốn lưu, dùng chế độ Offline, hoàn toàn không cần khóa.</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-2">
          <button
            type="button"
            className={`${btnSecondary} text-rose-600 dark:text-rose-400`}
            onClick={() => {
              onClear();
              setApiKey("");
            }}
            disabled={!config}
          >
            <Trash2 size={14} aria-hidden /> Xóa khóa
          </button>
          <div className="flex gap-2">
            <button type="button" className={btnSecondary} onClick={onClose}>Hủy</button>
            <button type="button" className={btnPrimary} onClick={submit}>Lưu cài đặt</button>
          </div>
        </div>
      </div>
    </div>
  );
}
