/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Send, AlertTriangle, PenTool, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Profile } from '../../types.js';
import { GlassCard, ConfirmModal } from '../ui/FeedbackComponents.js';
import { AutoStatsPanel } from '../reports/ReportComponents.js';

interface PiloteNewReportProps {
  currentUser: Profile;
  onNavigate: (route: string) => void;
}

export const PiloteNewReportView: React.FC<PiloteNewReportProps> = ({
  currentUser,
  onNavigate
}) => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Form entries
  const [qualitativeNotes, setQualitativeNotes] = useState('');
  const [disciplinaryNotes, setDisciplinaryNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isReadOnly, setIsReadOnly] = useState(false);

  // Model confirms
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false);

  useEffect(() => {
    const fetchDraftPrereq = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/reports/preview-stats', {
          headers: { 'x-user-id': currentUser.id }
        });
        const data = await res.json();
        if (res.ok) {
          setStats(data);
          if (data.draft) {
            setQualitativeNotes(data.draft.qualitative_notes || '');
            setDisciplinaryNotes(data.draft.disciplinary_notes || '');
            if (!data.draft.is_draft) {
              setIsReadOnly(true);
            }
          }
        } else {
          setError(data.error || "Une erreur est survenue lors du calcul préparatoire.");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDraftPrereq();
  }, [currentUser.id]);

  const handleSaveDraft = async () => {
    if (!stats) return;
    if (qualitativeNotes.length < 10) {
      alert("Les notes sur la leçon du jour doivent contenir au moins 10 caractères.");
      return;
    }

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id
        },
        body: JSON.stringify({
          session_id: stats.session_id,
          qualitative_notes: qualitativeNotes,
          disciplinary_notes: disciplinaryNotes,
          is_draft: true
        })
      });

      if (res.ok) {
        alert("Brouillon sauvegardé avec succès !");
        onNavigate('pilote/reports');
      } else {
        const d = await res.json();
        alert(d.error || "Une erreur s'est produite.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFinalSubmit = async () => {
    if (!stats) return;
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id
        },
        body: JSON.stringify({
          session_id: stats.session_id,
          qualitative_notes: qualitativeNotes,
          disciplinary_notes: disciplinaryNotes,
          is_draft: false
        })
      });

      if (res.ok) {
        setSubmitConfirmOpen(false);
        alert("Félicitations ! Votre rapport d'activité hebdomadaire est officiellement soumis et verrouillé !");
        onNavigate('pilote/reports');
      } else {
        const d = await res.json();
        alert(d.error || "Une erreur s'est produite.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (currentUser.role === 'copilote') {
    return (
      <div className="stars-bg min-h-screen flex items-center justify-center p-4">
        <GlassCard className="max-w-md w-full text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
          <h2 className="font-display font-black text-sm uppercase tracking-wider">ACCÈS CLIENT ADJOINT LIMITÉ</h2>
          <p className="text-xs text-text-muted">Seul le Pilote en titre du peloton dispose des accréditations requises pour rédiger et soumettre un rapport qualitatif au Responsable.</p>
          <button onClick={() => onNavigate('pilote/reports')} className="px-4 py-2 bg-primary rounded text-xs font-bold font-display tracking-widest text-white">RETOUR</button>
        </GlassCard>
      </div>
    );
  }

  return (
    <div id="new-report-form-workspace" className="stars-bg min-h-screen pb-12">
      <header className="sticky top-0 z-40 bg-bg-surface/90 border-b border-glass-border/30 backdrop-blur-md p-4 flex justify-between items-center select-none">
        <button
          onClick={() => onNavigate('pilote/reports')}
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text-primary transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour Cahier
        </button>

        <h1 className="font-display font-black text-sm text-amber-300 uppercase tracking-widest hidden sm:block">
          EXPÔSÉ HEBDOMADAIIRE CONSOLIDÉ
        </h1>

        <div className="text-xs">
          Pilote : <strong>{currentUser.full_name}</strong>
        </div>
      </header>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : error ? (
        <div className="max-w-md mx-auto mt-12 p-5 bg-red-500/10 border border-red-500/30 rounded-xl space-y-4">
          <p className="text-sm font-semibold text-red-400 text-left">{error}</p>
          <button onClick={() => onNavigate('pilote/dashboard')} className="w-full h-10 bg-bg-space hover:bg-glass-bg border border-glass-border text-xs font-bold tracking-wide rounded text-text-primary">Retour au Dashboard</button>
        </div>
      ) : stats && (
        <main className="max-w-3xl mx-auto p-4 sm:p-6 space-y-8 text-left">
          
          {/* Automatic stats prefill display */}
          <AutoStatsPanel stats={stats} />

          {/* Form input sections */}
          <GlassCard className="space-y-5">
            <div className="flex items-center gap-2 border-b border-glass-border/10 pb-2.5">
              <PenTool className="w-5 h-5 text-amber-400" />
              <h4 className="font-display font-bold text-sm text-text-primary uppercase tracking-wide">
                Exposé Pédagogique Manuel
              </h4>
            </div>

            {isReadOnly && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded text-xs text-emerald-300">
                🔒 Rapport Déjà Soumis : Ce formulaire est maintenant scellé en lecture seule et ne peut plus faire l'objet de modifications.
              </div>
            )}

            <div className="space-y-5">
              <div className="space-y-1.5 flex flex-col items-start w-full">
                <label className="text-xs font-semibold uppercase text-text-muted font-display block">Notes de leçon et points forts (Requis, min. 10 char.)</label>
                <textarea
                  value={qualitativeNotes}
                  onChange={(e) => setQualitativeNotes(e.target.value)}
                  disabled={isReadOnly}
                  placeholder="Résumé de la leçon biblique, points forts des astronautes, sujets abordés lors de la séance..."
                  className="w-full h-32 p-3 mt-1 text-xs rounded bg-bg-space border border-glass-border text-text-primary outline-none focus:border-primary disabled:opacity-55"
                  required
                />
              </div>

              <div className="space-y-1.5 flex flex-col items-start w-full">
                <label className="text-xs font-semibold uppercase text-text-muted font-display block">Notes disciplinaires (Optionnel)</label>
                <textarea
                  value={disciplinaryNotes}
                  onChange={(e) => setDisciplinaryNotes(e.target.value)}
                  disabled={isReadOnly}
                  placeholder="Actions disciplinaires prises, avertissements ou observations comportementales de la séance..."
                  className="w-full h-24 p-3 mt-1 text-xs rounded bg-bg-space border border-glass-border text-text-primary outline-none focus:border-primary disabled:opacity-55"
                />
              </div>
            </div>

            {/* Form actions row */}
            {!isReadOnly && (
              <div className="flex flex-col sm:flex-row gap-3 pt-5 border-t border-glass-border/10 justify-end select-none">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="h-10 px-4 rounded border border-glass-border text-xs hover:bg-glass-bg font-bold font-display text-text-primary transition flex items-center justify-center gap-1.5"
                >
                  <Save className="w-4 h-4 text-text-muted" />
                  Sauvegarder Brouillon
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (qualitativeNotes.length >= 10) {
                      setSubmitConfirmOpen(true);
                    } else {
                      alert("Notes sur la leçon du jour requises (min. 10 caractères).");
                    }
                  }}
                  className="h-10 px-5 rounded bg-primary text-white font-bold font-display text-xs tracking-wider flex items-center justify-center gap-1.5 hover:bg-primary/90 shadow transition"
                >
                  <Send className="w-4 h-4 text-white" />
                  Soumettre au Responsable
                </button>
              </div>
            )}
          </GlassCard>
        </main>
      )}

      {/* Confirmation of submission dialog modal */}
      {stats && (
        <ConfirmModal
          isOpen={submitConfirmOpen}
          title="Soumission définitive du rapport hebdomadaire"
          message="Une fois cet exposé soumis au Responsable Samuel, toute saisie ou modification sera scellée de manière permanente pour cette semaine. Confirmez-vous l'envoi de l'exposé ?"
          confirmText="Oui, soumettre"
          onConfirm={handleFinalSubmit}
          onCancel={() => setSubmitConfirmOpen(false)}
        />
      )}
    </div>
  );
};
