/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserPlus, Edit2, Shield, ToggleLeft, ToggleRight, Grid, User, LogOut, Loader2, Sparkles, Sliders } from 'lucide-react';
import { motion } from 'motion/react';
import { Profile, ChildClass, GroupColor, UserRole } from '../../types.js';
import { GlassCard } from '../ui/FeedbackComponents.js';
import { StatusBadge } from '../ui/BadgeComponents.js';

interface DeveloperControlCenterViewProps {
  currentUser: Profile;
  onLogout: () => void;
  onNavigate: (route: string) => void;
}

export const DeveloperControlCenterView: React.FC<DeveloperControlCenterViewProps> = ({
  currentUser,
  onLogout,
  onNavigate
}) => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('pilote');
  const [assignedClass, setAssignedClass] = useState<ChildClass>('Pionniers');
  const [assignedGroup, setAssignedGroup] = useState<GroupColor>('Jaune');
  const [errorMSG, setErrorMSG] = useState<string | null>(null);

  const classes: ChildClass[] = ['Pionniers', 'Explorateurs', 'Aventuriers', 'Aigles'];
  const groups: GroupColor[] = ['Jaune', 'Bleu', 'Vert', 'Rouge'];

  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/profiles', {
        headers: { 'x-user-id': currentUser.id }
      });
      const data = await res.json();
      if (res.ok) {
        setProfiles(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const openCreateModal = () => {
    setEditingProfile(null);
    setFullName('');
    setEmail('');
    setRole('pilote');
    setAssignedClass('Pionniers');
    setAssignedGroup('Jaune');
    setErrorMSG(null);
    setModalOpen(true);
  };

  const openEditModal = (p: Profile) => {
    setEditingProfile(p);
    setFullName(p.full_name);
    setEmail(p.email);
    setRole(p.role);
    setAssignedClass(p.assigned_class || 'Pionniers');
    setAssignedGroup(p.assigned_group || 'Jaune');
    setErrorMSG(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMSG(null);

    const isCopiloteOrPilote = role === 'pilote' || role === 'copilote';
    const payload = {
      full_name: fullName,
      email,
      role,
      assigned_class: isCopiloteOrPilote ? assignedClass : null,
      assigned_group: isCopiloteOrPilote ? assignedGroup : null
    };

    try {
      const url = editingProfile ? `/api/profiles/${editingProfile.id}` : '/api/profiles';
      const method = editingProfile ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors du traitement.');
      }

      setModalOpen(false);
      fetchProfiles();
    } catch (err: any) {
      setErrorMSG(err.message || 'Une opération a échoué.');
    }
  };

  const handleToggleStatus = async (profileId: string) => {
    try {
      const res = await fetch(`/api/profiles/${profileId}/toggle-status`, {
        method: 'POST',
        headers: { 'x-user-id': currentUser.id }
      });
      if (res.ok) {
        fetchProfiles();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id="developer-control-center" className="stars-bg min-h-screen flex text-left relative">
      {/* Structural Sidebar */}
      <aside className="w-64 bg-bg-surface border-r border-glass-border/30 hidden md:flex flex-col justify-between p-6">
        <div className="space-y-6">
          <div className="flex items-center gap-2 border-b border-glass-border/10 pb-4">
            <Sliders className="w-5 h-5 text-amber-400 animate-pulse" />
            <h2 className="font-display font-black text-sm tracking-widest text-text-primary uppercase">DEVELOPER OS</h2>
          </div>

          <nav className="space-y-1.5">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/10 border border-primary/20 text-primary font-semibold text-xs uppercase tracking-wide">
              <User className="w-4 h-4" />
              Utilisateurs & Matrix
            </button>
            <button
              onClick={() => onNavigate('leader/dashboard')}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-glass-bg/30 text-xs uppercase tracking-wide"
            >
              <Grid className="w-4 h-4" />
              Simuler Leader
            </button>
          </nav>
        </div>

        <div className="space-y-4">
          <div className="p-3 bg-bg-space/80 border border-glass-border/25 rounded-lg">
            <span className="block text-[10px] text-text-muted font-display uppercase">Utilisateur Actuel :</span>
            <span className="block text-xs text-amber-200 mt-1 font-semibold truncate">{currentUser.full_name}</span>
          </div>
          <button
            onClick={onLogout}
            className="w-full h-10 border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 text-red-400 rounded-lg text-xs font-semibold uppercase flex items-center justify-center gap-2 transition"
          >
            <LogOut className="w-4 h-4" />
            Se Déconnecter
          </button>
        </div>
      </aside>

      {/* Main Container Workstation */}
      <main className="flex-grow p-4 sm:p-8 space-y-8 overflow-y-auto">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <span className="text-[10px] text-primary uppercase font-display font-semibold tracking-wider">CONSOLE DE DÉVELOPPEMENT</span>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-text-primary tracking-tight uppercase mt-1">
              CENTRE DE CONTRÔLE SYSTEME
            </h1>
          </div>
          <button
            onClick={openCreateModal}
            className="h-11 px-5 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold text-xs font-display tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
          >
            <UserPlus className="w-4.5 h-4.5 text-white" />
            CRÉER UN UTILISATEUR
          </button>
        </div>

        {loading ? (
          <div className="h-64 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* User Management Table Section */}
            <GlassCard>
              <div className="border-b border-glass-border/15 pb-3 mb-4 flex justify-between items-center">
                <h3 className="font-display font-black text-sm text-text-primary uppercase tracking-wider">
                  MEMBRES DE L'ÉQUIPAGE EN SERVICE ({profiles.length})
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-glass-border/15 text-[10px] text-text-muted uppercase tracking-wider font-display font-semibold">
                      <th className="py-3 px-4">Nom Complet</th>
                      <th className="py-3 px-4">Rôle</th>
                      <th className="py-3 px-4">Classe Assignée</th>
                      <th className="py-3 px-4">Groupe Assigné</th>
                      <th className="py-3 px-4">Statut</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-glass-border/10 text-sm">
                    {profiles.map(p => (
                      <tr key={p.id} className="hover:bg-glass-bg/15 transition-all text-text-primary">
                        <td className="py-3.5 px-4 font-semibold">{p.full_name} <span className="block text-xs font-normal text-text-muted">{p.email}</span></td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs leading-none font-bold uppercase tracking-wider ${
                            p.role === 'developer' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                            p.role === 'leader' ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20' :
                            p.role === 'pilote' ? 'bg-blue-500/10 text-blue-300 border border-blue-500/20' :
                            'bg-teal-500/10 text-teal-300 border border-teal-500/20'
                          }`}>
                            {p.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-purple-300 font-medium">{p.assigned_class || '—'}</td>
                        <td className="py-3.5 px-4 text-emerald-300 font-medium">{p.assigned_group || '—'}</td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={p.is_active ? 'green' : 'amber'} label={p.is_active ? 'Actif' : 'Désactivé'} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => openEditModal(p)}
                              className="p-2 border border-glass-border/40 rounded hover:bg-glass-bg/40 hover:text-primary transition"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleToggleStatus(p.id)}
                              className={`p-2 border border-glass-border/40 rounded hover:bg-glass-bg/40 transition ${p.is_active ? 'text-red-400' : 'text-emerald-400'}`}
                            >
                              {p.is_active ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>

            {/* Section 2B Group Matrix Visualizer */}
            <GlassCard>
              <div className="border-b border-glass-border/15 pb-3 mb-5">
                <h3 className="font-display font-black text-sm text-text-primary uppercase tracking-wider">
                  MATRICE DE RÉPARTITION DES ÉQUIPAGES (4 × 4)
                </h3>
                <p className="text-xs text-text-muted mt-1">Intersections des 16 cellules d'encadrements régimentaires (Cliquable pour mise en valeur)</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {classes.map(c => 
                  groups.map(g => {
                    const pilote = profiles.find(p => p.role === 'pilote' && p.assigned_class === c && p.assigned_group === g && p.is_active);
                    const copilote = profiles.find(p => p.role === 'copilote' && p.assigned_class === c && p.assigned_group === g && p.is_active);

                    return (
                      <div
                        key={`${c}-${g}`}
                        className="bg-bg-space/40 rounded-xl p-4 border border-glass-border/20 text-left hover:border-primary/40 hover:bg-bg-surface/60 transition-all flex flex-col justify-between"
                      >
                        <div className="border-b border-glass-border/15 pb-2 mb-2">
                          <span className="block text-[11px] font-mono text-text-muted">{c}</span>
                          <span className="block text-[10px] text-amber-400 font-bold uppercase tracking-wider mt-0.5">Équipe {g}</span>
                        </div>
                        <div className="space-y-1.5 mt-2">
                          <span className="block text-[10px] text-text-muted font-display uppercase font-semibold">Pilote :</span>
                          <span className="text-xs text-text-primary font-medium truncate block">{pilote ? pilote.full_name : '🚨 Non assigné'}</span>
                          
                          <span className="block text-[10px] text-text-muted font-display uppercase font-semibold mt-1">Copilote :</span>
                          <span className="text-xs text-text-primary font-medium truncate block">{copilote ? copilote.full_name : '— Copilote vacant'}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </GlassCard>
          </div>
        )}
      </main>

      {/* Creation and Edit Modals */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-bg-space/80 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <motion.div
            className="bg-bg-surface border border-glass-border rounded-xl p-6 w-full max-w-md relative z-10"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <div className="border-b border-glass-border/15 pb-3 mb-5">
              <h3 className="font-display font-bold text-base text-text-primary">
                {editingProfile ? 'MODIFIER LE MEMBRE DE L\'ÉQUIPAGE' : 'CRÉER UN ENCADRANT DE MISSION'}
              </h3>
            </div>

            {errorMSG && <p className="p-3 bg-red-500/10 border border-red-500/30 rounded text-red-400 text-xs mb-4">{errorMSG}</p>}

            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div>
                <label className="text-xs font-semibold text-text-muted font-display uppercase">Nom complet</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-10 mt-1 pl-3 pr-3 text-sm rounded bg-bg-space border border-glass-border text-text-primary outline-none focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-text-muted font-display uppercase">Email d'inscription</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 mt-1 pl-3 pr-3 text-sm rounded bg-bg-space border border-glass-border text-text-primary outline-none focus:border-primary disabled:opacity-40"
                  disabled={!!editingProfile}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-text-muted font-display uppercase">Rôle Régimentaire</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full h-10 mt-1 pl-3 pr-3 text-sm rounded bg-bg-space border border-glass-border text-text-primary outline-none focus:border-primary"
                >
                  <option value="pilote">Pilote</option>
                  <option value="copilote">Copilote</option>
                  <option value="leader">Leader (Responsable)</option>
                  <option value="developer">Developer (Full-access)</option>
                </select>
              </div>

              {(role === 'pilote' || role === 'copilote') && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-text-muted font-display uppercase">Classe assignée</label>
                    <select
                      value={assignedClass}
                      onChange={(e) => setAssignedClass(e.target.value as ChildClass)}
                      className="w-full h-10 mt-1 pl-3 pr-3 text-sm rounded bg-bg-space border border-glass-border text-text-primary outline-none focus:border-primary"
                    >
                      {classes.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-text-muted font-display uppercase">Groupe assigné</label>
                    <select
                      value={assignedGroup}
                      onChange={(e) => setAssignedGroup(e.target.value as GroupColor)}
                      className="w-full h-10 mt-1 pl-3 pr-3 text-sm rounded bg-bg-space border border-glass-border text-text-primary outline-none focus:border-primary"
                    >
                      {groups.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-glass-border/10 mt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-glass-border/40 rounded text-sm text-text-muted hover:text-text-primary transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-white font-bold text-sm tracking-wide shadow-md"
                >
                  CONFIRMER
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
