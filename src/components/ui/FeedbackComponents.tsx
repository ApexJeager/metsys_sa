/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Lock, X, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// ── GLASS CARD WRAPPER ──────────────────────────────────
interface GlassCardProps {
  children: React.ReactNode;
  id?: string;
  className?: string;
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, id, className = "", onClick }) => {
  return (
    <div
      id={id || "glass-card"}
      onClick={onClick}
      className={`glass-panel p-5 transition-all duration-300 relative overflow-hidden backdrop-blur-md bg-opacity-75 ${onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

// ── PROGRESS BAR COMPONENT ──────────────────────────────
interface ProgressBarProps {
  current: number;
  max: number;
  color?: string; // e.g. bg-amber-400
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ current, max, color = "bg-primary-500", className = "" }) => {
  // Safe ratio calculation
  const percentage = max > 0 ? Math.min(100, Math.max(0, Math.round((current / max) * 100))) : 0;

  return (
    <div id="progress-bar-container" className={`w-full ${className}`}>
      <div className="w-full h-2 bg-bg-space/80 rounded-full overflow-hidden border border-glass-border/30">
        <motion.div
          className={`h-full ${color} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ type: "spring", stiffness: 60, damping: 15 }}
          style={{ boxShadow: '0 0 10px rgba(79, 142, 247, 0.5)' }}
        />
      </div>
      <div className="flex justify-between items-center mt-1.5 text-xs text-text-muted">
        <span className="font-mono">{current} / {max} pts</span>
        <span>{percentage}%</span>
      </div>
    </div>
  );
};

// ── SEASONAL PAUSE BANNER ───────────────────────────────
interface SeasonalPauseBannerProps {
  isActive: boolean;
  className?: string;
}

export const SeasonalPauseBanner: React.FC<SeasonalPauseBannerProps> = ({ isActive, className = "" }) => {
  if (!isActive) return null;

  return (
    <div
      id="seasonal-pause-banner"
      className={`w-full sticky top-0 z-50 bg-amber-500/90 text-bg-space px-4 py-3 flex items-center justify-center gap-3 font-semibold text-sm shadow-md backdrop-blur-sm border-b border-amber-600/30 ${className}`}
    >
      <Lock className="w-4.5 h-4.5 animate-bounce text-bg-space" />
      <span>
        Application verrouillée — Pause estivale active. La saisie de données est désactivée jusqu'à la réouverture.
      </span>
    </div>
  );
};

// ── CONFIRMATION MODAL COMPONENT ─────────────────────────
interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText?: string;
  isDestructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmText,
  cancelText = "Annuler",
  isDestructive = false,
  onConfirm,
  onCancel
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div id="confirm-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-bg-space/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
          />

          {/* Dialog Container */}
          <motion.div
            className="relative w-full max-w-md bg-bg-surface border border-glass-border/50 rounded-xl p-6 shadow-2xl z-10"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", duration: 0.3 }}
          >
            <button
              onClick={onCancel}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary transition"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <div className="flex gap-4 items-start">
              <div className={`p-2 rounded-lg ${isDestructive ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'}`}>
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-display font-bold text-lg text-text-primary tracking-tight mb-2">
                  {title}
                </h3>
                <p className="text-sm text-text-muted leading-relaxed mb-6">
                  {message}
                </p>

                <div className="flex gap-3 justify-end">
                  <button
                    onClick={onCancel}
                    className="px-4 py-2 border border-glass-border/30 rounded-lg text-sm font-medium text-text-muted hover:bg-glass-bg/50 hover:text-text-primary transition"
                  >
                    {cancelText}
                  </button>
                  <button
                    onClick={() => {
                      onConfirm();
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-bold shadow-md transition ${
                      isDestructive
                        ? 'bg-red-500 hover:bg-red-600 text-white'
                        : 'bg-amber-500 hover:bg-amber-600 text-bg-space'
                    }`}
                  >
                    {confirmText}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// ── LOADING SKELETON LOADER ──────────────────────────────
export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => {
  return (
    <div id="loading-skeleton" className="space-y-4 w-full">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="glass-panel p-5 animate-pulse bg-opacity-70 flex flex-col gap-3">
          <div className="h-4 bg-glass-border rounded-md w-1/3"></div>
          <div className="h-6 bg-glass-border rounded-md w-3/4"></div>
          <div className="h-3 bg-glass-border rounded-md w-2/3"></div>
        </div>
      ))}
    </div>
  );
};
