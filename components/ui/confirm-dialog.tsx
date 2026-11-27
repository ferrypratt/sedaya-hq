'use client';

import { Modal } from '@/components/ui/modal';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Lanjutkan',
  cancelLabel = 'Batal',
  tone = 'danger',
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      maxWidthClass="max-w-md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="btn-pill-ghost min-h-11 px-4"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={
              tone === 'danger'
                ? 'inline-flex items-center justify-center min-h-11 px-4 rounded-lg text-xs font-medium bg-ember-orange text-paper-white border border-ember-orange hover:opacity-90 transition-opacity'
                : 'btn-pill-terracotta min-h-11 px-4'
            }
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        {tone === 'danger' && (
          <div className="w-9 h-9 rounded-lg bg-ember-surface border border-ember-border flex items-center justify-center text-ember-orange shrink-0">
            <AlertTriangle className="w-4 h-4" strokeWidth={1.5} />
          </div>
        )}
        <p className="text-sm text-stone-gray leading-relaxed">{description}</p>
      </div>
    </Modal>
  );
}
