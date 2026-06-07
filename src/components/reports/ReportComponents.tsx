/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, UserCheck, BarChart2, ChevronDown, ChevronUp, FileText, AlertOctagon } from 'lucide-react';
import { WeeklyReport } from '../../types.js';
import { GlassCard } from '../ui/FeedbackComponents.js';
import { GroupBadge, ClassBadge } from '../ui/BadgeComponents.js';

// ── EXPANDABLE REPORT CARD ACCORDION ────────────────────
interface ReportCardProps {
  report: WeeklyReport & { submitted_by_name?: string; session_date?: string };
  onDraftClick?: () => void;
  className?: string;
}

export const ReportCard: React.FC<ReportCardProps> = ({ report, onDraftClick, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <GlassCard id={`report-accordion-${report.id}`} className={`p-0 overflow-hidden ${className}`}>
      {/* Header bar */}
      <div
        onClick={() => {
          if (report.is_draft && onDraftClick) {
            onDraftClick();
          } else {
            setIsOpen(!isOpen);
          }
        }}
        className="p-5 flex items-center justify-between cursor-pointer hover:bg-glass-bg/30 transition-all select-none"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2 text-primary font-semibold font-display text-sm">
            <Calendar className="w-4 h-4 text-primary" />
            {report.session_date || 'Date N/A'}
          </div>

          <div className="flex gap-1.5 flex-wrap">
            <ClassBadge classNameVal={report.class} />
            <GroupBadge color={report.group_color} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {report.is_draft ? (
            <span className="text-[10px] px-2 py-0.5 border border-amber-500/20 bg-amber-500/10 text-amber-300 font-bold rounded">
              Brouillon
            </span>
          ) : (
            <span className="text-[10px] px-2 py-0.5 border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 font-bold rounded">
              Soumis
            </span>
          )}

          {!report.is_draft && (
            <div>{isOpen ? <ChevronUp className="w-5 h-5 text-text-muted" /> : <ChevronDown className="w-5 h-5 text-text-muted" />}</div>
          )}
        </div>
      </div>

      {/* Expanded statistical content */}
      {isOpen && !report.is_draft && (
        <div className="px-5 pb-5 border-t border-glass-border/15 bg-bg-space/35 space-y-5 pt-4">
          {/* Quick Metrics grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-bg-surface/50 p-3.5 rounded-lg border border-glass-border/10">
            <div className="space-y-0.5">
              <span className="block text-[10px] uppercase font-display font-semibold text-text-muted">Inscrits de l'équipe</span>
              <span className="block text-base font-mono font-bold text-text-primary">{report.total_children}</span>
            </div>
            <div className="space-y-0.5">
              <span className="block text-[10px] uppercase font-display font-semibold text-text-muted">Élèves Présents</span>
              <span className="block text-base font-mono font-bold text-emerald-400">{report.total_present} présents</span>
            </div>
            <div className="space-y-0.5">
              <span className="block text-[10px] uppercase font-display font-semibold text-text-muted">Taux d'assiduité</span>
              <span className="block text-base font-mono font-bold text-primary">
                {report.total_children > 0 ? Math.round((report.total_present / report.total_children) * 100) : 0}%
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="block text-[10px] uppercase font-display font-semibold text-text-muted">Moyenne score</span>
              <span className="block text-base font-mono font-bold text-amber-400">{Math.round(report.avg_session_score)} pts</span>
            </div>
          </div>

          {/* Qualitative notes */}
          <div className="space-y-1.5 text-left">
            <span className="text-xs font-semibold text-text-muted font-display uppercase tracking-wide block">Commentaires du Pilote</span>
            <blockquote className="border-l-2 border-primary/40 bg-bg-surface/40 p-3 rounded-r-lg text-sm text-text-primary leading-relaxed whitespace-pre-wrap">
              {report.qualitative_notes}
            </blockquote>
          </div>

          {/* Disciplinary alerts */}
          {report.disciplinary_notes && (
            <div className="space-y-1.5 text-left">
              <span className="text-xs font-semibold text-amber-400 font-display uppercase tracking-wide flex items-center gap-1.5">
                <AlertOctagon className="w-3.5 h-3.5 text-amber-400" />
                Notes disciplinaires
              </span>
              <div className="bg-amber-500/5 border border-amber-500/20 p-3 rounded-lg text-sm text-amber-100 leading-relaxed whitespace-pre-wrap">
                {report.disciplinary_notes}
              </div>
            </div>
          )}

          {/* Author footer brief */}
          <div className="text-right text-[10px] text-text-muted mt-2 border-t border-glass-border/10 pt-2 font-semibold">
            Soumis par : {report.submitted_by_name} le {new Date(report.submitted_at).toLocaleDateString('fr-FR')}
          </div>
        </div>
      )}
    </GlassCard>
  );
};

// ── AUTO-POPULATED REPORT FORM PREVIEW ────────────────────
interface AutoStatsPanelProps {
  stats: {
    session_date: string;
    class: string;
    group_color: string;
    total_children: number;
    total_present: number;
    avg_session_score: number;
    best_score_display: string;
    new_astronauts: string[];
    promotions_list: string[];
  };
}

export const AutoStatsPanel: React.FC<AutoStatsPanelProps> = ({ stats }) => {
  return (
    <div id="auto-stats-report-panel" className="bg-bg-surface/50 border border-glass-border/30 rounded-xl p-5 space-y-4 text-left">
      <div className="flex items-center gap-2 border-b border-glass-border/10 pb-2.5">
        <BarChart2 className="w-5 h-5 text-primary" />
        <h4 className="font-display font-bold text-sm text-text-primary uppercase tracking-wide">
          Statistiques de la Session
        </h4>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <span className="block text-[10px] text-text-muted font-display uppercase font-semibold">Date de Session</span>
          <span className="text-sm font-mono font-bold text-text-primary mt-0.5 block">{stats.session_date}</span>
        </div>
        <div>
          <span className="block text-[10px] text-text-muted font-display uppercase font-semibold">Taux de Présence</span>
          <span className="text-sm font-mono font-bold text-emerald-400 mt-0.5 block">
            {stats.total_children > 0 ? `${stats.total_present} / ${stats.total_children}` : 'N/A'}{' '}
            <span className="text-xs text-text-muted font-sans font-normal">
              ({stats.total_children > 0 ? Math.round((stats.total_present / stats.total_children) * 100) : 0}%)
            </span>
          </span>
        </div>
        <div>
          <span className="block text-[10px] text-text-muted font-display uppercase font-semibold">Moyenne de Session</span>
          <span className="text-sm font-mono font-bold text-primary mt-0.5 block">{Math.round(stats.avg_session_score)} pts</span>
        </div>
        <div>
          <span className="block text-[10px] text-text-muted font-display uppercase font-semibold">Meilleur Score</span>
          <span className="text-sm font-semibold text-amber-300 mt-0.5 block truncate">{stats.best_score_display}</span>
        </div>
      </div>

      {/* Roster shifts details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-glass-border/10">
        <div>
          <span className="block text-xs font-semibold text-text-muted font-display uppercase tracking-wide">
            🚀 Nouveaux Astronautes (cette semaine)
          </span>
          {stats.new_astronauts.length > 0 ? (
            <ul className="list-disc leading-relaxed list-inside text-xs text-emerald-300 space-y-1 mt-1.5 font-medium">
              {stats.new_astronauts.map((name, idx) => (
                <li key={idx}>{name}</li>
              ))}
            </ul>
          ) : (
            <span className="text-xs text-text-muted italic block mt-1.5">Aucun</span>
          )}
        </div>
        <div>
          <span className="block text-xs font-semibold text-text-muted font-display uppercase tracking-wide">
            🎖 Promotions Activées (cette semaine)
          </span>
          {stats.promotions_list.length > 0 ? (
            <ul className="list-disc leading-relaxed list-inside text-xs text-amber-300 space-y-1 mt-1.5 font-medium">
              {stats.promotions_list.map((promo, idx) => (
                <li key={idx}>{promo}</li>
              ))}
            </ul>
          ) : (
            <span className="text-xs text-text-muted italic block mt-1.5">Aucune</span>
          )}
        </div>
      </div>
    </div>
  );
};
