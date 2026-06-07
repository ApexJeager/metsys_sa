/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Plus, Minus, Check, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { ScoreEntry, Child } from '../../types.js';
import { SCORING_METRICS, VISITOR_POINTS, computeSessionScore } from '../../constants.js';
import { getPromotionProgress, getNextRank } from '../../utils/rank-engine.js';
import { PointsDisplay } from '../ui/BadgeComponents.js';
import { ProgressBar } from '../ui/FeedbackComponents.js';

// ── SCORE TOGGLE COMPONENT ──────────────────────────────
interface ScoreToggleProps {
  label: string;
  points: number;
  value: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}

export const ScoreToggle: React.FC<ScoreToggleProps> = ({ label, points, value, onChange, disabled }) => {
  return (
    <motion.button
      id={`score-toggle-${label.toLowerCase().replace(/\s+/g, '-')}`}
      type="button"
      whileTap={disabled ? {} : { scale: 0.96 }}
      onClick={() => !disabled && onChange(!value)}
      className={`w-full min-h-[48px] px-4 rounded-full flex items-center justify-between font-medium text-sm transition-all shadow-md ${
        disabled ? 'opacity-50 pointer-events-none' : ''
      } ${
        value
          ? 'bg-emerald-500 text-white font-bold border border-emerald-400/30'
          : 'bg-bg-surface/60 border border-glass-border/30 hover:border-primary/50 text-text-primary'
      }`}
    >
      <div className="flex items-center gap-2">
        <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${value ? 'bg-white border-white text-emerald-500' : 'border-glass-border text-transparent'}`}>
          <Check className="w-3.5 h-3.5" strokeWidth={3} />
        </div>
        <span>{label}</span>
      </div>
      <span className={`font-mono font-bold text-xs ${value ? 'text-white' : 'text-amber-400'}`}>
        +{points} pts
      </span>
    </motion.button>
  );
};

// ── VISITOR COUNTER COMPONENT ────────────────────────────
interface VisitorCounterProps {
  count: number;
  onChange: (n: number) => void;
  disabled?: boolean;
}

export const VisitorCounter: React.FC<VisitorCounterProps> = ({ count, onChange, disabled }) => {
  return (
    <div id="visitor-counter" className="p-4 border border-glass-border/30 rounded-xl bg-bg-surface/40 flex items-center justify-between">
      <div>
        <span className="block text-sm font-semibold text-text-primary">Visiteurs</span>
        <span className="block text-xs text-text-muted mt-0.5">
          {count} visiteur{count > 1 ? 's' : ''} × {VISITOR_POINTS} pts = <span className="text-amber-400 font-mono font-bold">{count * VISITOR_POINTS} pts</span>
        </span>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={disabled || count <= 0}
          onClick={() => onChange(Math.max(0, count - 1))}
          className="w-10 h-10 rounded-lg flex items-center justify-center border border-glass-border/40 bg-bg-space hover:bg-glass-bg text-text-primary transition disabled:opacity-40"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="w-10 text-center font-mono font-bold text-lg text-amber-200">
          {count}
        </span>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(count + 1)}
          className="w-10 h-10 rounded-lg flex items-center justify-center border border-glass-border/40 bg-bg-space hover:bg-glass-bg text-text-primary transition disabled:opacity-40"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// ── SCORING PANEL (INTEGRATED WRAPPER) ─────────────────
interface ScoringPanelProps {
  child: Child;
  entry: ScoreEntry;
  onEntryChange: (updatedFields: Partial<ScoreEntry>) => void;
  disabled?: boolean;
  savingStatus?: boolean;
}

export const ScoringPanel: React.FC<ScoringPanelProps> = ({
  child,
  entry,
  onEntryChange,
  disabled = false,
  savingStatus = false
}) => {
  const currentSessionPoints = computeSessionScore(entry);
  const projectedTotal = child.grand_total - entry.session_score + currentSessionPoints;
  const progress = getPromotionProgress(projectedTotal, child.current_rank);
  const nextRank = getNextRank(child.current_rank);

  const handleToggle = (key: string, value: boolean) => {
    onEntryChange({ [key]: value });
  };

  const handleVisitorCount = (count: number) => {
    onEntryChange({ visitor_count: count });
  };

  return (
    <div id={`scoring-cockpit-${child.id}`} className="flex flex-col h-full justify-between">
      {/* Scrollable Upper Section */}
      <div className="space-y-6 pb-20">
        <div className="border-b border-glass-border/20 pb-4 flex justify-between items-start">
          <div>
            <h2 className="font-display font-bold text-xl text-text-primary tracking-tight">
              {child.full_name}
            </h2>
            <div className="flex gap-2 mt-1">
              <span className="text-xs px-2 py-0.5 border border-glass-border bg-bg-space rounded text-text-muted font-display font-semibold">
                Rang: {child.current_rank}
              </span>
              {savingStatus && (
                <span className="text-xs text-emerald-400 flex items-center gap-1 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  Sauvegardé ✓
                </span>
              )}
            </div>
          </div>
          <PointsDisplay points={child.grand_total} size="md" label="pts totaux" />
        </div>

        {/* Toggles Container */}
        <div className="space-y-2.5">
          <h3 className="text-xs uppercase tracking-wider font-semibold font-display text-text-muted">
            Éléments de notation du Vendredi
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SCORING_METRICS.map(metric => {
              const val = (entry as any)[metric.key] || false;
              return (
                <ScoreToggle
                  key={metric.key}
                  label={metric.label}
                  points={metric.points}
                  value={val}
                  disabled={disabled}
                  onChange={(v) => handleToggle(metric.key, v)}
                />
              );
            })}
          </div>
        </div>

        {/* Visitor Component */}
        <div className="space-y-2.5">
          <h3 className="text-xs uppercase tracking-wider font-semibold font-display text-text-muted">
            Score Visiteurs
          </h3>
          <VisitorCounter
            count={entry.visitor_count}
            disabled={disabled}
            onChange={handleVisitorCount}
          />
        </div>

        {/* Projection summary for testing */}
        {nextRank && (
          <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2">
            <h4 className="text-xs font-bold text-amber-300 font-display flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              Objectif: {nextRank.name}
            </h4>
            <ProgressBar current={projectedTotal} max={nextRank.threshold} color="bg-amber-400" />
            <p className="text-xs text-text-muted text-right">
              {progress.pointsNeeded > 0 ? `${progress.pointsNeeded} pts restants pour promotion` : 'Éligible pour promotion ⬆'}
            </p>
          </div>
        )}
      </div>

      {/* Floating Sticky Live Score Indicator */}
      <div className="fixed bottom-0 left-0 right-0 md:relative bg-bg-surface/90 border-t border-glass-border/30 p-4 flex flex-col sm:flex-row justify-between items-center gap-3 backdrop-blur-xl md:bg-transparent md:border-0 md:p-0 z-20">
        <div className="text-center sm:text-left">
          <span className="text-xs text-text-muted font-semibold uppercase tracking-wider font-display block">Score du jour</span>
          <span className="text-3xl font-mono font-black text-emerald-400 tracking-tight block">
            +{currentSessionPoints} <span className="text-xs font-sans text-text-muted font-normal">pts</span>
          </span>
        </div>
        <div className="text-center sm:text-right border-t border-glass-border/10 sm:border-t-0 pt-2 sm:pt-0 w-full sm:w-auto">
          <span className="text-xs text-text-muted block">Total projeté cumulé</span>
          <span className="text-2xl font-mono font-bold text-amber-200 block">
            {projectedTotal} <span className="text-xs font-sans font-normal text-text-muted">pts</span>
          </span>
        </div>
      </div>
    </div>
  );
};
