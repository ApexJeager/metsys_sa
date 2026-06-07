/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AreaChart, Users, CheckSquare, Calendar, Eye, Search, Edit3, Settings, AlertTriangle, LogOut, ChevronRight, Sliders, Play, Pause, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Profile, Child, WeeklyReport, ChildClass, GroupColor } from '../../types.js';
import { PointsDisplay } from '../ui/BadgeComponents.js';
import { GlassCard, ConfirmModal } from '../ui/FeedbackComponents.js';

interface LeaderDashboardProps {
  currentUser: Profile;
  onLogout: () => void;
  onNavigate: (route: string) => void;
}

export const LeaderDashboardView: React.FC<LeaderDashboardProps> = ({
  currentUser,
  onLogout,
  onNavigate
}) => {
  const [stats, setStats] = useState<any>(null);
  const [matrix, setMatrix] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Expanded Team Handle
  const [expandedCell, setExpandedCell] = useState<any | null>(null);

  // Search & Master overrides State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Child[]>([]);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [overrideModal, setOverrideModal] = useState<any | null>(null); // 'score' | 'total' | 'team' | null
  const [overrideReason, setOverrideReason] = useState('');
  const [overridePoints, setOverridePoints] = useState('');

  // Reassignments State
  const [reassignClass, setReassignClass] = useState<ChildClass>('Pionniers');
  const [reassignGroup, setReassignGroup] = useState<GroupColor>('Jaune');

  // Pause States
  const [activePause, setActivePause] = useState(false);
  const [pauseModalOpen, setPauseModalOpen] = useState(false);

  const classes: ChildClass[] = ['Pionniers', 'Explorateurs', 'Aventuriers', 'Aigles'];
  const groups: GroupColor[] = ['Jaune', 'Bleu', 'Vert', 'Rouge'];

  const loadLeaderData = async () => {
    setLoading(true);
    try {
      // 1. Load settings pause
      const setRes = await fetch('/api/settings');
      const setD = await setRes.json();
      setActivePause(setD.seasonal_pause);

      // 2. Load globally aggregated stats
      const statsRes = await fetch('/api/analytics/global', {
        headers: { 'x-user-id': currentUser.id }
      });
      const statsD = await statsRes.json();
      if (statsRes.ok) {
        setStats(statsD.stats);
        setMatrix(statsD.matrix);
      }

      // 3. Load general submitted reports
      const reportsRes = await fetch('/api/reports', {
        headers: { 'x-user-id': currentUser.id }
      });
      const reportsD = await reportsRes.json();
      if (reportsRes.ok) {
        setReports(reportsD.filter((r: any) => !r.is_draft).slice(0, 10)); // Top 10 submitted
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderData();
  }, []);

  // Search Children
  const handleSearch = async (val: string) => {
    setSearchQuery(val);
    if (val.length < 2) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await fetch('/api/children', {
        headers: { 'x-user-id': currentUser.id }
      });
      const data = await res.json();
      if (res.ok) {
        const matched = data.filter((c: Child) => c.full_name.toLowerCase().includes(val.toLowerCase()));
        setSearchResults(matched);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const selectChildForOverride = (child: Child) => {
    setSelectedChild(child);
    setSearchQuery('');
    setSearchResults([]);
    setOverridePoints(String(child.grand_total));
    setReassignClass(child.class);
    setReassignGroup(child.group_color);
  };

  const handleApplyOverride = async (action: 'override_total' | 'reassign_team') => {
    if (!selectedChild) return;
    if (!overrideReason) {
      alert("Le motif de modification est obligatoire.");
      return;
    }

    const payload: any = {
      action,
      child_id: selectedChild.id,
      reason: overrideReason,
      data: {}
    };

    if (action === 'override_total') {
      payload.data.grand_total = overridePoints;
    } else if (action === 'reassign_team') {
      payload.data.class = reassignClass;
      payload.data.group = reassignGroup;
    }

    try {
      const res = await fetch('/api/leader/override', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id
        },
        body: JSON.stringify(payload)
      });
      const d = await res.json();
      if (res.ok) {
        alert("Action rémanente enregistrée avec succès !");
        setSelectedChild(null);
        setOverrideReason('');
        setOverrideModal(null);
        loadLeaderData();
      } else {
        alert(d.error || "Erreur lors de la modification.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleSeasonalPause = async () => {
    const nextValue = !activePause;
    try {
      const res = await fetch('/api/settings/seasonal-pause', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id
        },
        body: JSON.stringify({ value: String(nextValue) })
      });
      if (res.ok) {
        setActivePause(nextValue);
        setPauseModalOpen(false);
        loadLeaderData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id="leader-dashboard-view" className="stars-bg min-h-screen pb-12">
      {/* Sticky header navigations */}
      <header className="sticky top-0 z-40 bg-bg-surface/90 border-b border-glass-border/30 backdrop-blur-md p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center">
            <Sliders className="w-5 h-5 text-primary animate-pulse" />
          </div>
          <div>
            <h1 className="font-display font-black text-base text-text-primary uppercase tracking-wider">
              COCKPIT DU RESPONSABLE ASBF
            </h1>
            <span className="text-xs text-text-muted">Vue globale & consolidations</span>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => onNavigate('leader/reports')}
            className="flex-1 sm:flex-none h-10 px-4 rounded-lg border border-glass-border/40 text-xs font-semibold uppercase hover:bg-glass-bg/30 text-text-primary transition"
          >
            Rapports & Heatmap
          </button>
          {currentUser.role === 'developer' && (
            <button
              onClick={() => onNavigate('developer/control-center')}
              className="px-3 py-2.5 rounded-lg text-theme-gold hover:text-white hover:bg-glass-bg border border-amber-500/10 text-xs uppercase"
            >
              Console Dev
            </button>
          )}
          <button
            onClick={onLogout}
            className="p-2.5 border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 text-red-400 rounded-lg text-xs"
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>
        </div>
      </header>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-8 text-left">
          
          {/* SECTION 3A: Global Aggregated metrics */}
          {stats && (
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="glass-panel p-4 bg-opacity-65 flex flex-col justify-between">
                <span className="text-[10px] uppercase font-display font-semibold text-text-muted">Total inscrits</span>
                <span className="text-2xl font-mono font-black text-text-primary mt-2">{stats.total_children}</span>
              </div>
              <div className="glass-panel p-4 bg-opacity-65 flex flex-col justify-between">
                <span className="text-[10px] uppercase font-display font-semibold text-text-muted">Sceau Astronaute ✓</span>
                <span className="text-2xl font-mono font-black text-emerald-400 mt-2">{stats.cleared_astronautes}</span>
              </div>
              <div className="glass-panel p-4 bg-opacity-65 flex flex-col justify-between">
                <span className="text-[10px] uppercase font-display font-semibold text-text-muted">Validations en attente</span>
                <span className="text-2xl font-mono font-black text-amber-300 mt-2">{stats.pending_gateway}</span>
              </div>
              <div className="glass-panel p-4 bg-opacity-65 flex flex-col justify-between">
                <span className="text-[10px] uppercase font-display font-semibold text-text-muted">Sessions enregistrées</span>
                <span className="text-2xl font-mono font-black text-primary mt-2">{stats.total_sessions}</span>
              </div>
              <div className="glass-panel p-4 bg-opacity-65 flex flex-col justify-between">
                <span className="text-[10px] uppercase font-display font-semibold text-text-muted">Assiduité moyenne</span>
                <span className="text-2xl font-mono font-black text-teal-300 mt-2">{stats.presence_rate}%</span>
              </div>
              <div className="glass-panel p-4 bg-opacity-65 flex flex-col justify-between">
                <span className="text-[10px] uppercase font-display font-semibold text-text-muted">Dernier Vendredi</span>
                <span className="text-sm font-mono font-black text-purple-300 mt-3">{stats.last_session_date}</span>
              </div>
            </div>
          )}

          {/* SECTION 3B: Interactive 4x4 matrix */}
          <div className="space-y-3">
            <h2 className="font-display font-bold text-base text-text-primary uppercase tracking-wider">
              MATRICE D'ACTIVITÉ DES CELLULES (4 × 4)
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {classes.map(c =>
                groups.map(g => {
                  const cell = matrix.find(cell => cell.class === c && cell.group === g);
                  if (!cell) return null;

                  return (
                    <div
                      key={`${c}-${g}`}
                      onClick={() => setExpandedCell(cell)}
                      className="bg-bg-surface/50 border border-glass-border/20 rounded-xl p-4 cursor-pointer hover:border-primary/45 hover:scale-[1.01] transition text-left space-y-3 relative overflow-hidden"
                    >
                      <div className="border-b border-glass-border/15 pb-2">
                        <span className="block text-[11px] font-semibold text-purple-300 font-display">{c}</span>
                        <span className="block text-[10px] font-black text-amber-400 mt-0.5">GROUPE {g}</span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs text-text-primary block font-medium truncate">Pilote: {cell.pilote_name || 'Inconnu'}</span>
                        <div className="flex justify-between items-center text-[10px] text-text-muted pt-1">
                          <span>👤 {cell.children_count} inscrits</span>
                          <span>📈 {cell.attendance_rate}% prés.</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* SECTION 3D: Master overrides panel */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <GlassCard className="md:col-span-2 space-y-5">
              <div className="border-b border-glass-border/15 pb-3">
                <h3 className="font-display font-black text-sm text-text-primary uppercase tracking-wide flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-primary" />
                  PANNEAU DE MODIFICATIONS ET TRANSFERTS REGLEMENTAIRES
                </h3>
              </div>

              {/* Search interface */}
              <div className="space-y-1.5 relative">
                <label className="text-xs font-semibold text-text-muted uppercase font-display">Recherche globale d'un enfant</label>
                <div className="relative">
                  <Search className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted pointer-events-none mt-3.5 w-4 h-4" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="Saisissez un nom complet d'élève..."
                    className="w-full h-11 pl-10 pr-4 mt-1 rounded bg-bg-space/80 border border-glass-border text-text-primary text-sm outline-none"
                  />
                </div>

                {/* Instant matched drop-down results */}
                {searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 z-50 bg-bg-elevated border border-glass-border shadow-2xl rounded-lg divide-y divide-glass-border/10">
                    {searchResults.map(child => (
                      <div
                        key={child.id}
                        onClick={() => selectChildForOverride(child)}
                        className="p-3.5 hover:bg-glass-bg/25 cursor-pointer text-sm flex justify-between items-center"
                      >
                        <span className="font-semibold text-text-primary">{child.full_name}</span>
                        <span className="text-xs text-text-muted">{child.class} × Equipe {child.group_color}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Selected Child display and modification panel */}
              {selectedChild && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 rounded-xl border border-glass-border/30 bg-bg-space/35 space-y-4"
                >
                  <div className="flex justify-between items-start border-b border-glass-border/10 pb-3">
                    <div>
                      <h4 className="font-bold text-text-primary text-base">{selectedChild.full_name}</h4>
                      <p className="text-xs text-text-muted mt-0.5">Fiche de service : {selectedChild.class} × {selectedChild.group_color} | Rang: {selectedChild.current_rank}</p>
                    </div>
                    <PointsDisplay points={selectedChild.grand_total} size="sm" />
                  </div>

                  {/* Mandat overrides inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                    {/* Direct Points Modifier */}
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-text-muted uppercase">Nouveau Score Cumule</label>
                      <input
                        type="number"
                        value={overridePoints}
                        onChange={(e) => setOverridePoints(e.target.value)}
                        className="w-full h-10 pl-3 text-sm rounded bg-bg-space border border-glass-border text-text-primary outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setOverrideModal('points')}
                        className="h-9 px-3 text-xs bg-amber-500 hover:bg-amber-600 text-bg-space font-bold rounded"
                      >
                        Forcer les points
                      </button>
                    </div>

                    {/* Team Transfer modifier */}
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-text-muted uppercase">Réassigner le Peloton (Equipe)</label>
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={reassignClass}
                          onChange={(e) => setReassignClass(e.target.value as ChildClass)}
                          className="h-10 text-xs rounded bg-bg-space border border-glass-border text-text-primary outline-none"
                        >
                          {classes.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <select
                          value={reassignGroup}
                          onChange={(e) => setReassignGroup(e.target.value as GroupColor)}
                          className="h-10 text-xs rounded bg-bg-space border border-glass-border text-text-primary outline-none"
                        >
                          {groups.map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOverrideModal('team')}
                        className="h-9 px-3 text-xs bg-primary hover:bg-primary/95 text-white font-bold rounded"
                      >
                        Changer de peloton
                      </button>
                    </div>
                  </div>

                  {/* Mandatory override reason text space */}
                  <div className="space-y-1.5 pt-2 border-t border-glass-border/10">
                    <label className="text-xs font-semibold text-red-400 uppercase">Motif réglementaire requis (Audit trail)</label>
                    <textarea
                      value={overrideReason}
                      onChange={(e) => setOverrideReason(e.target.value)}
                      placeholder="Motif justifiant le forçage manuel (Ex: Correction d'une erreur de saisie du pilote...)"
                      className="w-full h-16 p-2 rounded bg-bg-space border border-glass-border text-text-primary text-xs outline-none"
                      required
                    />
                  </div>
                </motion.div>
              )}
            </GlassCard>

            {/* SECTION 3E: Global seasonal pause switch */}
            <GlassCard className="flex flex-col justify-between space-y-5">
              <div className="border-b border-glass-border/15 pb-3">
                <h3 className="font-display font-black text-sm text-text-primary uppercase tracking-wide flex items-center gap-2">
                  <Settings className="w-5 h-5 text-amber-500" />
                  PAUSE SAISONNIÈRE GLOBALE
                </h3>
              </div>

              <div className="space-y-4">
                <span className="block text-xs text-text-muted leading-relaxed">
                  L'activation de cette pause verrouille la modification ou création de registres de scores par l'ensemble des Pilotes.
                </span>

                <div className="flex items-center justify-between p-3.5 rounded-lg border border-glass-border/15 bg-bg-space/50">
                  <span className="text-xs font-semibold font-display">Statut actuel :</span>
                  {activePause ? (
                    <span className="text-xs px-2.5 py-1 bg-red-500/10 border border-red-500/20 text-red-400 font-bold rounded">EN PAUSE</span>
                  ) : (
                    <span className="text-xs px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold rounded">ACTIF (EN SERVICE)</span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPauseModalOpen(true)}
                className={`w-full h-12 rounded-lg font-bold font-display text-xs flex items-center justify-center gap-2 shadow-md transition outline-none cursor-pointer ${
                  activePause
                    ? 'bg-transparent border border-emerald-500 hover:bg-emerald-500/10 text-emerald-400'
                    : 'bg-transparent border border-red-500 hover:bg-red-500/10 text-red-500'
                }`}
              >
                {activePause ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                {activePause ? 'RÉACTIVER LE SERVICE DES SCORES' : 'SCELLER ET ACTIVER LA PAUSE SAISONNIÈRE'}
              </button>
            </GlassCard>
          </div>

          {/* SECTION 3C: Chronological qualitatively reported inbox */}
          <div className="space-y-3">
            <h2 className="font-display font-bold text-base text-text-primary uppercase tracking-wider">
              BOÎTE DE RÉCEPTION DES RAPPORTS HEBDOMADAIRES
            </h2>
            {reports.length === 0 ? (
              <p className="text-sm text-text-muted italic">Aucun rapport qualitatif n'a encore été soumis par les pilotes.</p>
            ) : (
              <div className="space-y-3.5">
                {reports.map(report => (
                  <div key={report.id} className="glass-panel p-5 bg-opacity-40 space-y-3 relative">
                    <div className="flex justify-between items-start border-b border-glass-border/10 pb-2">
                      <div>
                        <span className="font-display font-medium text-primary text-sm">Semaine du {report.session_date}</span>
                        <span className="block text-xs text-text-muted mt-0.5">{report.class} × Equipe {report.group_color} — Pilote : {report.submitted_by_name}</span>
                      </div>
                      <div className="text-right">
                        <span className="block text-xs font-semibold text-text-primary">{report.total_present} présents / {report.total_children}</span>
                        <span className="block text-[10px] text-amber-400 mt-0.5">Moy: {Math.round(report.avg_session_score)} pts</span>
                      </div>
                    </div>
                    <blockquote className="text-xs text-text-primary leading-relaxed whitespace-pre-wrap italic">
                      "{report.qualitative_notes}"
                    </blockquote>
                    {report.disciplinary_notes && (
                      <div className="flex items-center gap-2 text-[10px] text-amber-400 bg-amber-500/5 p-2 rounded border border-amber-500/15">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Note disciplinaire : {report.disciplinary_notes}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Expanded Matrix Cell dialog modals slider */}
      <AnimatePresence>
        {expandedCell && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-bg-space/80 backdrop-blur-sm" onClick={() => setExpandedCell(null)} />
            <motion.div
              layoutId={`cell-${expandedCell.class}-${expandedCell.group}`}
              className="bg-bg-surface border border-glass-border rounded-xl p-6 w-full max-w-md relative z-10"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
            >
              <div className="border-b border-glass-border/15 pb-2.5 mb-4">
                <span className="block text-xs font-semibold text-purple-300 font-display">{expandedCell.class}</span>
                <h3 className="font-display font-black text-lg text-amber-300">GROUPE {expandedCell.group}</h3>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="block text-[10px] text-text-muted uppercase">Pilote Titulaire</span>
                    <span className="font-semibold block text-text-primary mt-1">{expandedCell.pilote_name || '—'}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-text-muted uppercase">Copilote Adjoint</span>
                    <span className="font-semibold block text-text-primary mt-1">{expandedCell.copilote_name || '—'}</span>
                  </div>
                </div>

                <div className="border-t border-glass-border/10 pt-3">
                  <span className="block text-[10px] text-text-muted uppercase font-display mb-2">Top 5 Meilleurs Elèves</span>
                  {expandedCell.top_performers.length === 0 ? (
                    <span className="text-xs text-text-muted italic">Aucun élève actif dans ce groupe.</span>
                  ) : (
                    <ul className="space-y-2 mt-1">
                      {expandedCell.top_performers.map((performer: any, id: number) => (
                        <li key={id} className="flex justify-between items-center text-xs p-2 rounded bg-bg-space/40 border border-glass-border/10">
                          <span className="font-medium">{performer.name} <span className="text-[10px] text-text-muted">({performer.rank})</span></span>
                          <span className="font-mono font-bold text-amber-400">{performer.grand_total} pts</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Modals for Overrides */}
      <ConfirmModal
        isOpen={overrideModal !== null}
        title="Confirmation de forçage réglementaire"
        message={`Confirmez-vous l'application de ce forçage d'override direct pour ${selectedChild?.full_name} ? Un audit trail sera archivé avec le motif fourni.`}
        confirmText="Confirmer le forçage"
        onConfirm={() => {
          if (overrideModal === 'points') handleApplyOverride('override_total');
          if (overrideModal === 'team') handleApplyOverride('reassign_team');
        }}
        onCancel={() => setOverrideModal(null)}
      />

      {/* Confirmation Modals for Pause */}
      <ConfirmModal
        isOpen={pauseModalOpen}
        title={activePause ? "Confirmation de réouverture" : "SCELLER LES SCORES — Pause saisonnière"}
        message={
          activePause
            ? "Êtes-vous sûr de vouloir réouvrir le service d'évaluation ? Tous les pilotes pourront à nouveau éditer et saisir les points."
            : "Êtes-vous sûr de vouloir de sceller l'application ? Tout le back-office pilote sera gelé et de nouvelles absences/présences de session ne pourront pas être transmises."
        }
        confirmText={activePause ? "Oui, réactiver" : "Confirmer la pause"}
        isDestructive={!activePause}
        onConfirm={toggleSeasonalPause}
        onCancel={() => setPauseModalOpen(false)}
      />
    </div>
  );
};
