/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Shield, Star, Award } from 'lucide-react';
import { GroupColor, ChildClass } from '../../types.js';

// ── GROUP BADGE COMPONENT ──────────────────────────────
interface GroupBadgeProps {
  color: GroupColor;
  className?: string;
}

export const GroupBadge: React.FC<GroupBadgeProps> = ({ color, className = "" }) => {
  const styles: Record<GroupColor, string> = {
    Jaune: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
    Bleu: 'bg-blue-500/10 border-blue-500/30 text-blue-300',
    Vert: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
    Rouge: 'bg-red-500/10 border-red-500/30 text-red-300',
  };

  return (
    <span id={`group-badge-${color.toLowerCase()}`} className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[color]} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${color === 'Jaune' ? 'bg-amber-400' : color === 'Bleu' ? 'bg-blue-400' : color === 'Vert' ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
      Groupe {color}
    </span>
  );
};

// ── CLASS BADGE COMPONENT ───────────────────────────────
interface ClassBadgeProps {
  classNameVal: ChildClass;
  className?: string;
}

export const ClassBadge: React.FC<ClassBadgeProps> = ({ classNameVal, className = "" }) => {
  const styles: Record<ChildClass, string> = {
    Pionniers: 'bg-purple-500/10 border-purple-500/30 text-purple-300',
    Explorateurs: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300',
    Aventuriers: 'bg-orange-500/10 border-orange-500/30 text-orange-300',
    Aigles: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  };

  return (
    <span id={`class-badge-${classNameVal.toLowerCase()}`} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${styles[classNameVal]} ${className}`}>
      {classNameVal}
    </span>
  );
};

// ── RANK BADGE COMPONENT ────────────────────────────────
interface RankBadgeProps {
  rankName: string;
  className?: string;
}

export const RankBadge: React.FC<RankBadgeProps> = ({ rankName, className = "" }) => {
  const isCup = rankName === 'Coupe de Timothée';
  const isDefault = rankName === 'Recrue';

  return (
    <span id="rank-badge" className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold font-display border border-amber-500/30 bg-gradient-to-r from-amber-500/5 to-amber-700/10 text-amber-200 shadow-sm ${className}`}>
      {isCup ? (
        <Award className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
      ) : isDefault ? (
        <Star className="w-3.5 h-3.5 text-slate-400" />
      ) : (
        <Shield className="w-3.5 h-3.5 text-amber-400" />
      )}
      {rankName}
    </span>
  );
};

// ── POINTS DISPLAY COMPONENT ────────────────────────────
interface PointsDisplayProps {
  points: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PointsDisplay: React.FC<PointsDisplayProps> = ({ points, label = "pts", size = "md", className = "" }) => {
  const sizes = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-3xl',
  };

  return (
    <div id="points-display shadow" className={`font-mono font-bold text-amber-100 flex items-baseline gap-1 ${className}`}>
      <span className={`${sizes[size]} tracking-tight text-glow-blue`}>{points}</span>
      <span className="text-xs text-text-muted font-sans font-normal">{label}</span>
    </div>
  );
};

// ── STATUS BADGE COMPONENT ──────────────────────────────
interface StatusBadgeProps {
  status: 'green' | 'amber' | 'red';
  label: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label, className = "" }) => {
  const styles = {
    green: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    amber: 'bg-amber-500/10 border-amber-500/20 text-text-muted',
    red: 'bg-red-500/10 border-red-500/20 text-red-400',
  };

  return (
    <span id="status-badge" className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${styles[status]} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === 'green' ? 'bg-emerald-500' : status === 'amber' ? 'bg-amber-500' : 'bg-red-500'}`}></span>
      {label}
    </span>
  );
};
