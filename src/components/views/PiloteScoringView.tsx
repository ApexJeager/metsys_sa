/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Search, CheckCircle, FileText, Download, Loader2, Award, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Profile, Child, ScoreEntry } from '../../types.js';
import { computeSessionScore } from '../../constants.js';
import { jsPDF } from 'jspdf';
import { ClassBadge, GroupBadge } from '../ui/BadgeComponents.js';
import { GlassCard } from '../ui/FeedbackComponents.js';
import { ScoringPanel } from '../scoring/ScoringPanel.js';

interface PiloteScoringProps {
  currentUser: Profile;
  onNavigate: (route: string) => void;
}

export const PiloteScoringView: React.FC<PiloteScoringProps> = ({
  currentUser,
  onNavigate
}) => {
  const [session, setSession] = useState<any>(null);
  const [children, setChildren] = useState<Child[]>([]);
  const [entries, setEntries] = useState<ScoreEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Search filter
  const [search, setSearch] = useState('');
  
  // Selected child index handles
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  
  // Auto saving indicator status
  const [savingId, setSavingId] = useState<string | null>(null);
  
  // Debate checking non Friday alarm
  const [showWarning, setShowWarning] = useState(false);

  const debounceTimers = useRef<Record<string, NodeJS.Timeout>>({});

  const loadSession = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/sessions/current', {
        headers: { 'x-user-id': currentUser.id }
      });
      const data = await res.json();
      if (res.ok) {
        setSession(data.session);
        setChildren(data.children);
        setEntries(data.entries);

        if (data.children.length > 0) {
          setSelectedChildId(data.children[0].id);
        }

        // Determine if today is indeed a Friday
        const day = new Date().getDay();
        if (day !== 5) { // 5 is Friday
          setShowWarning(true);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();

    // Clean up debounces on unmount
    return () => {
      Object.values(debounceTimers.current).forEach(clearTimeout);
    };
  }, []);

  // Filter children listing
  const filteredChildren = children.filter(c => c.full_name.toLowerCase().includes(search.toLowerCase()));

  // Active child handle
  const activeChild = children.find(c => c.id === selectedChildId);
  const activeEntry = entries.find(e => e.child_id === selectedChildId);

  // Debounced API score upsert saver (500ms)
  const handleScoreChange = (childId: string, updatedFields: Partial<ScoreEntry>) => {
    // 1. Update client side state instantly for buttery responsive feel
    setEntries(prev => prev.map(e => {
      if (e.child_id === childId) {
        const merged = { ...e, ...updatedFields };
        merged.session_score = computeSessionScore(merged);
        return merged;
      }
      return e;
    }));

    // Show saving pulse
    setSavingId(childId);

    // 2. Debounce and save to server
    if (debounceTimers.current[childId]) {
      clearTimeout(debounceTimers.current[childId]);
    }

    debounceTimers.current[childId] = setTimeout(async () => {
      const clientEntry = entries.find(e => e.child_id === childId);
      const targetEntry = clientEntry ? { ...clientEntry, ...updatedFields } : null;
      if (!targetEntry) return;

      try {
        const res = await fetch(`/api/score-entries/${targetEntry.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-user-id': currentUser.id
          },
          body: JSON.stringify(updatedFields)
        });
        const data = await res.json();
        if (res.ok) {
          // Check if newly qualified for promotion
          if (data.eligible_for_promotion) {
            alert(`🎖 Éligibilité supérieure détectée ! ${data.child_name} s'est qualifié(e) pour le grade de : ${data.next_rank}. Validez son passage requis sous son profil !`);
          }
          // Refresh children catalog values to synchronize points
          fetch('/api/children', { headers: { 'x-user-id': currentUser.id } })
            .then(r => r.json())
            .then(updatedChildren => setChildren(updatedChildren))
            .catch(() => {});
        }
      } catch (err) {
        console.error("Auto saving error", err);
      } finally {
        setSavingId(null);
      }
    }, 500);
  };

  // Bulk operation: mark everyone present
  const handleMarkAllPresent = async () => {
    if (!session) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/sessions/${session.id}/mark-all-present`, {
        method: 'POST',
        headers: {
          'x-user-id': currentUser.id
        }
      });
      if (res.ok) {
        // Reload all data
        await loadSession();
        alert("Tous les astronautes de l'équipage ont été cochés Présents pour aujourd'hui !");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Exporter Session PDF
  const handleExportPDF = () => {
    if (!session || children.length === 0) return;
    const doc = new jsPDF();
    
    doc.setFont("Orbitron", "bold");
    doc.setFontSize(18);
    doc.text(`FEUILLE DE SCORE DE SESSION — VENDREDI ${session.session_date}`, 15, 20);
    
    doc.setFont("Inter", "normal");
    doc.setFontSize(10);
    doc.text(`Classe : ${currentUser.assigned_class} × Equipe : ${currentUser.assigned_group}`, 15, 27);
    doc.text(`Saisie encadree par : ${currentUser.full_name}`, 15, 33);
    
    doc.setDrawColor(79, 142, 247);
    doc.line(15, 38, 195, 38);

    doc.setFontSize(11);
    doc.setFont("Orbitron", "bold");
    doc.text("Astronaute", 15, 46);
    doc.text("Grade", 80, 46);
    doc.text("Presence", 130, 46);
    doc.text("Score", 175, 46);
    
    doc.line(15, 49, 195, 49);

    let yOffset = 57;
    children.forEach(child => {
      const entry = entries.find(e => e.child_id === child.id);
      const scoreVal = entry ? entry.session_score : 0;
      const isPres = entry && entry.is_present ? "Present" : "Absent";

      doc.setFont("Inter", "semibold");
      doc.text(child.full_name, 15, yOffset);
      doc.setFont("Inter", "normal");
      doc.text(child.current_rank, 80, yOffset);
      doc.text(isPres, 130, yOffset);
      doc.setFont("JetBrains Mono", "bold");
      doc.text(`+${scoreVal} pts`, 175, yOffset);
      
      yOffset += 10;
      if (yOffset > 270) {
        doc.addPage();
        yOffset = 25;
      }
    });

    doc.save(`Scores-Session-${session.session_date}-${currentUser.assigned_class}-${currentUser.assigned_group}.pdf`);
  };

  return (
    <div id="friday-scoring-workspace" className="stars-bg min-h-screen flex flex-col justify-between">
      
      {/* Structural Headers */}
      <header className="bg-bg-surface/95 border-b border-glass-border/30 p-4 flex flex-col sm:flex-row justify-between items-center gap-4 z-10 select-none">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('pilote/dashboard')}
            className="p-2 border border-glass-border/40 rounded hover:bg-glass-bg transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-text-muted" />
          </button>
          <div>
            <h1 className="font-display font-black text-sm text-text-primary uppercase tracking-wider">
              SAISIE DES SCORES DU VENDREDI
            </h1>
            <span className="text-xs text-text-muted mt-0.5">Session active : {session ? session.session_date : 'N/A'}</span>
          </div>
        </div>

        {/* Warning Toast non-friday validation */}
        {showWarning && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-amber-500/10 border border-amber-500/25 text-[10px] text-amber-300 font-bold">
            ⚠️ Attention : Hors Vendredi (Entrainement)
          </div>
        )}

        <div className="flex gap-2">
          <ClassBadge classNameVal={currentUser.assigned_class!} />
          <GroupBadge color={currentUser.assigned_group!} />
        </div>
      </header>

      {loading ? (
        <div className="flex-grow flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        /* Dual-panel scoring framework container */
        <div className="flex-grow flex flex-col md:flex-row">
          
          {/* LEFT PANEL SIDEBAR LIST */}
          <section className="w-full md:w-80 bg-bg-surface/60 border-r border-glass-border/20 p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted pointer-events-none mt-3 w-3.5 h-3.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Recherche rapide d'un élève..."
                  className="w-full h-10 pl-8 pr-3 rounded bg-bg-space/80 border border-glass-border/40 text-xs text-text-primary outline-none focus:border-primary"
                />
              </div>

              {/* scorable active catalog */}
              <div className="divide-y divide-glass-border/10 overflow-y-auto max-h-[30vh] md:max-h-[55vh] space-y-1">
                {filteredChildren.map(child => {
                  const entry = entries.find(e => e.child_id === child.id);
                  const scorePoints = entry ? entry.session_score : 0;
                  const scoredStatus = entry && entry.is_present;

                  return (
                    <div
                      key={child.id}
                      onClick={() => setSelectedChildId(child.id)}
                      className={`p-3.5 rounded-lg flex justify-between items-center cursor-pointer transition ${
                        selectedChildId === child.id
                          ? 'bg-primary/20 border border-primary/30'
                          : 'hover:bg-glass-bg/10 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {/* presence status dot */}
                        <span className={`w-2 h-2 rounded-full ${scoredStatus ? 'bg-emerald-500 shadow shadow-emerald-400' : 'bg-slate-500'}`} />
                        <span className="text-xs font-semibold text-text-primary leading-none truncate block max-w-[130px]">
                          {child.full_name}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {savingId === child.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                        ) : (
                          <span className="font-mono text-xs font-bold text-emerald-400">+{scorePoints}p</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={handleMarkAllPresent}
              className="w-full h-10 border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-400 rounded-lg text-xs font-semibold uppercase flex items-center justify-center gap-2 transition"
            >
              <Users className="w-4 h-4" />
              Tout Marquer Présent
            </button>
          </section>

          {/* RIGHT PANEL SCORING PANEL */}
          <section className="flex-grow p-4 sm:p-6 bg-bg-space/30 overflow-y-auto relative min-h-[50vh] md:min-h-0 text-left">
            {activeChild && activeEntry ? (
              <ScoringPanel
                child={activeChild}
                entry={activeEntry}
                onEntryChange={(fields) => handleScoreChange(activeChild.id, fields)}
                savingStatus={savingId === activeChild.id}
              />
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center text-text-muted italic space-y-2">
                <FileText className="w-10 h-10 opacity-40 text-primary" />
                <span>Sélectionnez un membre de l'équipage pour débuter l'enregistrement de ses notes.</span>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Exporter session summary PDF footer row */}
      <footer className="bg-bg-surface/90 border-t border-glass-border/25 p-4 flex justify-between items-center select-none z-10">
        <span className="text-xs text-text-muted">Total d'élèves à évaluer : <strong>{children.length}</strong></span>
        <button
          onClick={handleExportPDF}
          disabled={children.length === 0}
          className="h-10 px-4 rounded border border-glass-border hover:bg-glass-bg text-xs font-semibold uppercase tracking-wide flex items-center gap-2 disabled:opacity-45 disabled:pointer-events-none"
        >
          <Download className="w-4 h-4" />
          Exporter Résumé PDF
        </button>
      </footer>
    </div>
  );
};
