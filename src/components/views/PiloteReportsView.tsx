/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowLeft, BookOpen, FileSpreadsheet, Loader2, Sparkles } from 'lucide-react';
import { Profile, WeeklyReport } from '../../types.js';
import { StatusBadge } from '../ui/BadgeComponents.js';
import { GlassCard } from '../ui/FeedbackComponents.js';
import { ReportCard } from '../reports/ReportComponents.js';

interface PiloteReportsProps {
  currentUser: Profile;
  onNavigate: (route: string) => void;
}

export const PiloteReportsView: React.FC<PiloteReportsProps> = ({
  currentUser,
  onNavigate
}) => {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reports', {
        headers: { 'x-user-id': currentUser.id }
      });
      const data = await res.json();
      if (res.ok) {
        setReports(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleDraftClick = () => {
    onNavigate('pilote/reports/new');
  };

  return (
    <div id="pilote-reports" className="stars-bg min-h-screen pb-12">
      {/* Header navigations */}
      <header className="sticky top-0 z-40 bg-bg-surface/90 border-b border-glass-border/30 backdrop-blur-md p-4 flex justify-between items-center select-none">
        <button
          onClick={() => onNavigate('pilote/dashboard')}
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text-primary transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Dashboard
        </button>

        <h1 className="font-display font-black text-sm text-amber-300 uppercase tracking-widest hidden sm:block">
          CAHIER DES RAPPORTS PARTICULIERS
        </h1>

        <button
          onClick={() => onNavigate('pilote/reports/new')}
          disabled={currentUser.role === 'copilote'}
          className="h-10 px-4 rounded bg-primary hover:bg-primary/90 text-white font-bold font-display text-xs tracking-wider flex items-center gap-1.5 shadow shadow-primary/20 disabled:opacity-45 disabled:pointer-events-none"
        >
          RÉDIGER RAPPORTS
        </button>
      </header>

      <main className="max-w-4xl mx-auto p-4 sm:p-6 space-y-8 text-left">
        <div>
          <span className="text-[10px] text-primary uppercase font-display font-semibold tracking-wider">MES CONSOLS HEBDOMADAIRES</span>
          <h2 className="font-display font-black text-xl sm:text-2xl text-text-primary uppercase mt-1">
            ARCHIVES DES EXPOSÉS QUALITATIFS
          </h2>
        </div>

        {currentUser.role === 'copilote' && (
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 rounded">
            📜 En tant que <strong>Copilote Adjoint</strong>, vous accédez à cette table en lecture uniquement. La validation finale ou rédaction des rapports hebdomadaires incombe au Pilote titulaire.
          </div>
        )}

        {loading ? (
          <div className="h-62 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center text-xs text-text-muted italic bg-bg-surface/40 rounded-xl border border-glass-border/10 space-y-2">
            <BookOpen className="w-8 h-8 mx-auto opacity-35" />
            <span>Aucun rapport d'activité n'est aujourd'hui archivé pour votre peloton.</span>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map(report => (
              <ReportCard
                key={report.id}
                report={report}
                onDraftClick={handleDraftClick}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
