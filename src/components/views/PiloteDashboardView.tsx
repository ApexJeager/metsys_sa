/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Play, UserPlus, FileText, ArrowUp, Lock, Search, Sliders, LogOut, Loader2, Sparkles, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Profile, Child, ChildClass, GroupColor } from '../../types.js';
import { GlassCard, SeasonalPauseBanner } from '../ui/FeedbackComponents.js';
import { ClassBadge, GroupBadge, RankBadge, PointsDisplay } from '../ui/BadgeComponents.js';
import { ChildCard } from '../children/ChildrenComponents.js';

interface PiloteDashboardProps {
  currentUser: Profile;
  onLogout: () => void;
  onNavigate: (route: string) => void;
}

export const PiloteDashboardView: React.FC<PiloteDashboardProps> = ({
  currentUser,
  onLogout,
  onNavigate
}) => {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [paused, setPaused] = useState(false);

  // Filters and Queries
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'points' | 'rank' | 'status'>('name');

  // Register Modal state
  const [registerModal, setRegisterModal] = useState(false);
  const [newChildName, setNewChildName] = useState('');
  const [registerError, setRegisterError] = useState<string | null>(null);

  const fetchChildren = async () => {
    setLoading(true);
    try {
      const setRes = await fetch('/api/settings');
      const setD = await setRes.json();
      setPaused(setD.seasonal_pause);

      const res = await fetch('/api/children', {
        headers: {
          'x-user-id': currentUser.id
        }
      });
      const data = await res.json();
      if (res.ok) {
        setChildren(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChildren();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChildName) return;

    setRegisterError(null);
    try {
      const res = await fetch('/api/children', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id
        },
        body: JSON.stringify({ full_name: newChildName })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Une erreur s'est produite.");
      }

      setNewChildName('');
      setRegisterModal(false);
      fetchChildren();
    } catch (err: any) {
      setRegisterError(err.message || 'Échec de la validation.');
    }
  };

  // Filter & Sort Children computation
  const filteredChildren = children.filter(c => c.full_name.toLowerCase().includes(search.toLowerCase()));
  const sortedChildren = [...filteredChildren].sort((a, b) => {
    if (sortBy === 'name') return a.full_name.localeCompare(b.full_name);
    if (sortBy === 'points') return b.grand_total - a.grand_total;
    if (sortBy === 'rank') return b.current_rank.localeCompare(a.current_rank);
    // Sort uncleared on top, or cleared otherwise
    return (a.gateway_cleared === b.gateway_cleared) ? 0 : a.gateway_cleared ? 1 : -1;
  });

  const promotionQueue = children.filter(c => c.eligible_for_promotion);

  const handleOpenScoring = () => {
    if (paused) {
      alert("La pause saisonnière est active, les écritures sont bloquées.");
      return;
    }
    onNavigate('pilote/scoring');
  };

  return (
    <div id="pilote-dashboard" className="stars-bg min-h-screen pb-16">
      <SeasonalPauseBanner isActive={paused} />

      {/* Scoped Dashboard Navigation header */}
      <header className="sticky top-0 z-40 bg-bg-surface/90 border-b border-glass-border/35 backdrop-blur-md p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 w-full sm:w-auto">
          <div className="flex flex-col">
            <h1 className="font-display font-black text-base text-text-primary uppercase tracking-wider">
              PUPITRE DES PILOTES ASBF
            </h1>
            <span className="text-xs text-text-muted mt-0.5">Encadrant : {currentUser.full_name}</span>
          </div>

          <div className="flex gap-2">
            <ClassBadge classNameVal={currentUser.assigned_class!} />
            <GroupBadge color={currentUser.assigned_group!} />
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {currentUser.role === 'developer' && (
            <button
              onClick={() => onNavigate('developer/control-center')}
              className="px-2.5 py-1.5 border border-glass-border rounded text-xs"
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
          
          {/* SECTION 5B: Sticky buttons grid for quick actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              type="button"
              disabled={paused}
              onClick={handleOpenScoring}
              className="h-14 font-display font-bold text-xs uppercase tracking-wider rounded-xl bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white flex items-center justify-center gap-2 px-5 py-4 cursor-pointer hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20 transition disabled:opacity-40 disabled:pointer-events-none"
            >
              <Play className="w-4.5 h-4.5 text-white" />
              🚀 Ouvrir Session du Vendredi
            </button>

            <button
              type="button"
              disabled={paused}
              onClick={() => setRegisterModal(true)}
              className="h-14 font-display font-bold text-xs uppercase tracking-wider rounded-xl border border-glass-border/40 hover:border-primary/50 text-text-primary flex items-center justify-center gap-2 px-5 py-4 cursor-pointer hover:-translate-y-0.5 hover:shadow-lg transition disabled:opacity-40 disabled:pointer-events-none"
            >
              <UserPlus className="w-4.5 h-4.5 text-primary" />
              ➕ Ajouter un Nouveau Recrut
            </button>

            {currentUser.role === 'copilote' ? (
              <div className="group relative w-full">
                <button
                  type="button"
                  className="w-full h-14 font-display font-bold text-xs uppercase tracking-wider rounded-xl border border-glass-border/30 bg-bg-surface/30 text-text-muted flex items-center justify-center gap-2 px-5 py-4 cursor-not-allowed opacity-50"
                  disabled
                >
                  <FileText className="w-4.5 h-4.5" />
                  📋 Soumettre Rapport
                </button>
                <div className="absolute top-full left-0 right-0 z-50 p-2 text-[10px] text-center bg-bg-elevated border border-glass-border text-amber-400 rounded opacity-0 group-hover:opacity-100 transition duration-200 mt-1 shadow-lg pointer-events-none font-semibold">
                  Seul le Pilote peut soumettre le rapport.
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('pilote/reports')}
                className="h-14 font-display font-bold text-xs uppercase tracking-wider rounded-xl border border-glass-border/30 hover:border-primary/50 text-text-primary flex items-center justify-center gap-2 px-5 py-4 cursor-pointer hover:-translate-y-0.5 hover:shadow-lg transition"
              >
                <FileText className="w-4.5 h-4.5 text-teal-300" />
                📋 Soumettre / Rapports
              </button>
            )}
          </div>

          {/* SECTION 5C: Non empty space Promotion Queue */}
          {promotionQueue.length > 0 && (
            <div className="p-5 border border-amber-500/50 bg-gradient-to-r from-amber-500/5 to-amber-700/10 rounded-xl space-y-3.5 gold-pulse-box">
              <h2 className="font-display font-black text-sm text-amber-300 uppercase tracking-widest flex items-center gap-2">
                <ArrowUp className="w-4.5 h-4.5 text-amber-400 animate-bounce" />
                EN ATTENTE DE PROMOTION ({promotionQueue.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {promotionQueue.map(child => (
                  <div
                    key={child.id}
                    onClick={() => onNavigate(`pilote/children/${child.id}`)}
                    className="p-3 border border-amber-500/25 bg-bg-space/40 rounded-lg hover:border-amber-500 hover:scale-[1.01] transition cursor-pointer flex justify-between items-center"
                  >
                    <div>
                      <span className="block font-semibold text-sm text-text-primary truncate">{child.full_name}</span>
                      <span className="text-xs text-text-muted mt-0.5 block">Pret d'evaluation vers rang superieur</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-amber-400" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Catalog Roster List search bar */}
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-glass-border/15 pb-2.5">
              <h3 className="font-display font-black text-base text-text-primary uppercase tracking-wider">
                ROSTER DE L'ÉQUIPAGE ({sortedChildren.length} élèves)
              </h3>

              <div className="flex flex-wrap items-center gap-3">
                {/* Real-time search */}
                <div className="relative">
                  <Search className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted pointer-events-none mt-3 w-4 h-4" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filtrer en direct..."
                    className="h-10 pl-9 pr-4 rounded bg-bg-space border border-glass-border/60 text-xs text-text-primary outline-none focus:border-primary"
                  />
                </div>

                {/* Sort dropdown */}
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-text-muted" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="h-10 text-xs rounded bg-bg-space border border-glass-border/60 text-text-primary outline-none"
                  >
                    <option value="name">Par nom</option>
                    <option value="points">Par points (décroissant)</option>
                    <option value="rank">Par rang</option>
                    <option value="status">Par statut</option>
                  </select>
                </div>
              </div>
            </div>

            {sortedChildren.length === 0 ? (
              <p className="text-sm text-text-muted italic">Aucun astronaute correspondant de trouvé.</p>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
                {sortedChildren.map(child => (
                  <ChildCard
                    key={child.id}
                    child={child}
                    onClick={() => onNavigate(`pilote/children/${child.id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Adding a manual Recruit Modal */}
      {registerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-bg-space/80 backdrop-blur-sm" onClick={() => setRegisterModal(false)} />
          <motion.div
            className="bg-bg-surface border border-glass-border/80 rounded-xl p-6 w-full max-w-sm relative z-10 text-left"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <div className="border-b border-glass-border/15 pb-2.5 mb-4">
              <h3 className="font-display font-bold text-base text-text-primary uppercase tracking-wide">
                ➕ ENREGISTRER UN RECRUT
              </h3>
            </div>

            {registerError && (
              <p className="p-2.5 bg-red-500/10 border border-red-500/25 text-red-400 rounded text-xs mb-3">{registerError}</p>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-text-muted font-display uppercase">Nom complet de l'élève</label>
                <input
                  type="text"
                  value={newChildName}
                  onChange={(e) => setNewChildName(e.target.value)}
                  placeholder="Ex: Jean Dupont"
                  className="w-full h-11 pl-3 mt-1 rounded bg-bg-space border border-glass-border text-sm text-text-primary outline-none focus:border-primary"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs opacity-80 pt-1">
                <div className="p-2 bg-bg-space rounded border border-glass-border/10">
                  <span className="text-[10px] text-text-muted block font-display uppercase font-semibold">Classe</span>
                  <span className="font-semibold block mt-0.5">{currentUser.assigned_class}</span>
                </div>
                <div className="p-2 bg-bg-space rounded border border-glass-border/10">
                  <span className="text-[10px] text-text-muted block font-display uppercase font-semibold">Equipe</span>
                  <span className="font-semibold block mt-0.5">{currentUser.assigned_group}</span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-glass-border/10">
                <button
                  type="button"
                  onClick={() => setRegisterModal(false)}
                  className="px-4 py-2 border border-glass-border/40 rounded text-xs text-text-muted hover:text-text-primary transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-white font-bold text-xs font-display tracking-widest shadow"
                >
                  ENREGISTRER
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
