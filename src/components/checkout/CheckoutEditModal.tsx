'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Sparkles, X } from 'lucide-react';
import { formatUYUShort } from '@/lib/catalog';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';
import { CartItem, DORSAL_PRICE, PATCH_PRICE } from '@/context/StoreContext';

interface CheckoutEditModalProps {
  editingItem: CartItem | null;
  editDorsalEnabled: boolean;
  setEditDorsalEnabled: (val: boolean) => void;
  editPlayerName: string;
  setEditPlayerName: (val: string) => void;
  editPlayerNumber: string;
  setEditPlayerNumber: (val: string) => void;
  editCopaPatch: boolean;
  setEditCopaPatch: (val: boolean) => void;
  onClose: () => void;
  onSave: (e: React.FormEvent) => void;
}

export function CheckoutEditModal({
  editingItem,
  editDorsalEnabled,
  setEditDorsalEnabled,
  editPlayerName,
  setEditPlayerName,
  editPlayerNumber,
  setEditPlayerNumber,
  editCopaPatch,
  setEditCopaPatch,
  onClose,
  onSave,
}: CheckoutEditModalProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!editingItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingItem, onClose]);

  return (
    <AnimatePresence>
      {editingItem && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-custom-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0.15, ease: MOTION_EASE }
              : { duration: MOTION_DURATION.fast, ease: MOTION_EASE }
          }
          className="fixed inset-0 z-50 bg-pitch-deep/80 backdrop-blur-sm flex items-center justify-center p-4 overscroll-contain"
          onClick={onClose}
        >
          <motion.form
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { transform: 'scale(0.96)', opacity: 0 }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { transform: 'scale(1)', opacity: 1 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { transform: 'scale(0.96)', opacity: 0 }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.15, ease: MOTION_EASE }
                : { duration: MOTION_DURATION.base, ease: MOTION_EASE }
            }
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
            onSubmit={onSave}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain bg-pitch-card border border-border-subtle rounded-xl p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary-container" aria-hidden="true" />
                <h3
                  id="edit-custom-modal-title"
                  className="font-display text-[22px] uppercase text-text-primary font-bold"
                >
                  Editar Estampado
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar modal"
                className="min-w-10 min-h-10 flex items-center justify-center rounded-full hover:bg-surface-container text-text-secondary"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4">
              <label className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low cursor-pointer">
                <span className="text-[13px] font-semibold text-text-primary">
                  Incluir Nombre y Dorsal (+{formatUYUShort(DORSAL_PRICE)} UYU)
                </span>
                <input
                  type="checkbox"
                  checked={editDorsalEnabled}
                  onChange={(e) => setEditDorsalEnabled(e.target.checked)}
                  className="accent-primary-container w-4 h-4"
                />
              </label>

              {editDorsalEnabled && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label
                      htmlFor="edit-player-name"
                      className="block text-xs font-semibold text-text-secondary mb-1"
                    >
                      Nombre en Espalda
                    </label>
                    <input
                      id="edit-player-name"
                      name="playerName"
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      maxLength={14}
                      value={editPlayerName}
                      onChange={(e) => setEditPlayerName(e.target.value.toUpperCase())}
                      placeholder="VALVERDE"
                      className="w-full bg-surface-container-low text-text-primary font-display text-[20px] uppercase px-3 py-2 rounded border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-player-number"
                      className="block text-xs font-semibold text-text-secondary mb-1"
                    >
                      Número
                    </label>
                    <input
                      id="edit-player-number"
                      name="playerNumber"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={2}
                      value={editPlayerNumber}
                      onChange={(e) => setEditPlayerNumber(e.target.value.replace(/\D/g, ''))}
                      placeholder="15"
                      className="w-full bg-surface-container-low text-text-primary font-display text-[20px] text-center px-3 py-2 rounded border border-border-subtle focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
                    />
                  </div>
                </div>
              )}

              <label className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low cursor-pointer">
                <span className="text-[13px] font-semibold text-text-primary">
                  Parche (+{formatUYUShort(PATCH_PRICE)} UYU)
                </span>
                <input
                  type="checkbox"
                  checked={editCopaPatch}
                  onChange={(e) => setEditCopaPatch(e.target.checked)}
                  className="accent-primary-container w-4 h-4"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-10 px-4 py-2 rounded bg-surface-container text-text-secondary hover:text-text-primary text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-10 px-5 py-2 rounded bg-primary-container hover:bg-surface-tint text-pitch-deep font-display text-[18px] uppercase font-bold"
              >
                Guardar Estampado
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
