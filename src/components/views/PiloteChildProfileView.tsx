/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, Award, Table, ShieldAlert, Sparkles, ArrowLeft, Sliders, Calendar, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Profile, Child, Prerequisites, RankPromotion, ScoreEntry } from '../../types.js';
import { getPromotionProgress, getNextRank } from '../../utils/rank-engine.js';
import { RANKS } from '../../constants.js';
import { ClassBadge, GroupBadge, RankBadge, PointsDisplay } from '../ui/BadgeComponents.js';
import { GlassCard, ProgressBar, ConfirmModal } from '../ui/FeedbackComponents.js';
import { PrerequisiteChecklist, PromotionCard, PromotionCelebration } from '../children/ChildrenComponents.js';

interface PiloteChildProfileProps {
  currentUser: Profile;
  childId: string;
  onNavigate: (route: string) => void;
}

export const PiloteChildProfileView: React.FC<PiloteChildProfileProps> = ({
  currentUser,
  childId,
  onNavigate
}) => {
  const [data, setData] = useState<{
    child: Child;
    prerequisites: Prerequisites | null;
    promotions: (RankPromotion & { verified_by_name?: string })[];
    scores: (ScoreEntry & { session_date?: string; cumulative_at_date?: number })[];
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'scores' | 'timeline' | 'prereq'>('profile');
  
  // Modals status
  const [promoteConfirmOpen, setPromoteConfirmOpen] = useState(false);
  const [gatewayConfirmOpen, setGatewayConfirmOpen] = useState(false);
  
  // Celebrate display state
  const [celebrationOn, setCelebrationOn] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/children/${childId}`, {
        headers: { 'x-user-id': currentUser.id }
      });
      const resData = await res.json();
      if (res.ok) {
        setData(resData);
      } else {
        alert(resData.error || "Une erreur s'est produite lors du chargement de la fiche.");
        onNavigate('pilote/dashboard');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [childId]);

  if (loading || !data) {
    return (
      <div className="stars-bg min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const { child, prerequisites, promotions, scores } = data;
  const nextRank = getNextRank(child.current_rank);
  const progress = getPromotionProgress(child.grand_total, child.current_rank);

  // Sparkline computation: using simple SVG
  const pointsHistory = [...scores].reverse().map(s => s.cumulative_at_date || 0);
  const maxVal = Math.max(...pointsHistory, 1);
  const svgWidth = 300;
  const svgHeight = 60;
  const pointsString = pointsHistory.map((val, idx) => {
    const x = pointsHistory.length > 1 ? (idx / (pointsHistory.length - 1)) * svgWidth : svgWidth / 2;
    const y = svgHeight - (val / maxVal) * svgHeight;
    return `${x},${y}`;
  }).join(' ');

  // Update check trigger
  const handlePrereqChange = async (updatedFields: Partial<Prerequisites>) => {
    setSavingStatus(true);
    try {
      const res = await fetch(`/api/children/${child.id}/prerequisites`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id
        },
        body: JSON.stringify(updatedFields)
      });
      if (res.ok) {
        loadProfile();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingStatus(false);
    }
  };

  // Turn Uncleared on cleared OFFICIAL ASTRONAUTE
  const handleClearGateway = async () => {
    try {
      const res = await fetch(`/api/children/${child.id}/clear-gateway`, {
        method: 'POST',
        headers: { 'x-user-id': currentUser.id }
      });
      if (res.ok) {
        setGatewayConfirmOpen(false);
        loadProfile();
        alert("Félicitations ! L'élève est officiellement intronisé comme un Astronaute !");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Lock promotion and trigger confettis overlay celebration
  const handleConfirmPromotion = async () => {
    try {
      const res = await fetch(`/api/children/${child.id}/promote`, {
        method: 'POST',
        headers: { 'x-user-id': currentUser.id }
      });
      if (res.ok) {
        setPromoteConfirmOpen(false);
        setCelebrationOn(true);
        // Play celebration audio or timeout block after 3 seconds
        setTimeout(() => {
          setCelebrationOn(false);
          loadProfile();
        }, 3200);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id={`profile-workspace-${child.id}`} className="stars-bg min-h-screen pb-12 relative">
      
      {/* Full Confetti triggers */}
      <PromotionCelebration
        isVisible={celebrationOn}
        childName={child.full_name}
        newRankName={nextRank ? nextRank.name : 'Vétéran'}
      />

      <header className="sticky top-0 z-40 bg-bg-surface/90 border-b border-glass-border/30 backdrop-blur-md p-4 flex justify-between items-center">
        <button
          onClick={() => onNavigate('pilote/dashboard')}
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text-primary transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Mon Equipage
        </button>

        <h1 className="font-display font-black text-sm text-amber-300 uppercase tracking-widest hidden sm:block">
          Dossier Régimentaire
        </h1>

        <div className="flex gap-2 text-xs">
          <ClassBadge classNameVal={child.class} />
          <GroupBadge color={child.group_color} />
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 sm:p-6 space-y-8 text-left">
        
        {/* Child Banner header cards summaries */}
        <div className="glass-panel p-5 sm:p-6 flex flex-col sm:flex-row justify-between sm:items-center gap-5 bg-opacity-70">
          <div className="space-y-2">
            <h2 className="font-display font-black text-xl sm:text-2xl text-text-primary uppercase tracking-tight">
              {child.full_name}
            </h2>
            <div className="flex flex-wrap gap-2 items-center">
              <RankBadge rankName={child.current_rank} />
              {child.gateway_cleared ? (
                <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full font-bold">
                  Astronaute Officiel ✓
                </span>
              ) : (
                <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full font-bold">
                  En attente de validation
                </span>
              )}
            </div>
          </div>

          <div className="bg-bg-space/50 px-5 py-3 rounded-lg border border-glass-border/30 flex items-center gap-3">
            <div>
              <span className="block text-[9px] font-display text-text-muted uppercase font-bold">Solde de Points</span>
              <PointsDisplay points={child.grand_total} size="lg" />
            </div>
          </div>
        </div>

        {/* Dynamic tab menu switches */}
        <div className="flex border-b border-glass-border/15">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider font-display border-b-2 transition ${
              activeTab === 'profile' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-text-primary'
            }`}
          >
            Fiche Principale
          </button>
          <button
            onClick={() => setActiveTab('scores')}
            className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider font-display border-b-2 transition ${
              activeTab === 'scores' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-text-primary'
            }`}
          >
            Scores ({scores.length})
          </button>
          <button
            onClick={() => {
              if (prerequisites) setActiveTab('prereq');
            }}
            disabled={!prerequisites}
            className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider font-display border-b-2 transition disabled:opacity-30 ${
              activeTab === 'prereq' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-text-primary'
            }`}
          >
            Validation ({prerequisites ? `${(prerequisites.consecutive_fridays_count >= 3 ? 1 : 0) + (prerequisites.motto_recited ? 1 : 0) + (prerequisites.timothy_verse ? 1 : 0) + (prerequisites.new_testament_books ? 1 : 0)}/4` : '—'})
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider font-display border-b-2 transition ${
              activeTab === 'timeline' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-text-primary'
            }`}
          >
            Rangs ({promotions.length})
          </button>
        </div>

        {/* Dynamic tab content area */}
        <div className="space-y-6">
          
          {/* TAB 1: Profile and promotions indicator */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              {child.eligible_for_promotion && nextRank && (
                <PromotionCard
                  childName={child.full_name}
                  nextRankName={nextRank.name}
                  scripture={nextRank.scripture}
                  onVerify={() => setPromoteConfirmOpen(true)}
                />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Points details and limits bar */}
                <GlassCard className="space-y-4">
                  <h3 className="font-display font-bold text-xs uppercase tracking-wider text-text-muted border-b border-glass-border/10 pb-2">
                    Progression de GRADE
                  </h3>
                  
                  {nextRank ? (
                    <div className="space-y-4 pt-1">
                      <div className="flex justify-between items-baseline text-xs text-text-primary">
                        <span>Objectif : <strong>{nextRank.name}</strong></span>
                        <span className="font-mono text-amber-300 font-bold">{nextRank.threshold} pts</span>
                      </div>
                      
                      <ProgressBar current={child.grand_total} max={nextRank.threshold} color="bg-primary" />
                      
                      <p className="text-xs text-text-muted italic text-center block pt-2">
                        Plus que <strong className="text-amber-400 font-normal font-mono">{progress.pointsNeeded} pts</strong> d'entraînements pour se qualifier !
                      </p>
                    </div>
                  ) : (
                    <div className="text-center p-3 text-amber-400 text-xs font-semibold">
                      🎓 Rang Maximum "Coupe de Timothée" déjà validé et atteint !
                    </div>
                  )}
                </GlassCard>

                {/* Score sparkline performance brief */}
                <GlassCard className="space-y-3.5 flex flex-col justify-between">
                  <h3 className="font-display font-bold text-xs uppercase tracking-wider text-text-muted border-b border-glass-border/10 pb-2">
                    Courbe de progression de score
                  </h3>

                  {pointsHistory.length < 2 ? (
                    <p className="text-xs text-text-muted italic text-center my-auto">Enregistrez un minimum de deux sessions de notation pour activer le sparkline.</p>
                  ) : (
                    <div className="flex flex-col items-center justify-center my-auto">
                      <svg width="100%" height="60" viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="text-primary overflow-visible">
                        <polyline
                          fill="none"
                          stroke="url(#sparkline-gradient)"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={pointsString}
                        />
                        <defs>
                          <linearGradient id="sparkline-gradient" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#4F8EF7" />
                            <stop offset="100%" stopColor="#22D3EE" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <span className="block text-[9px] text-text-muted mt-2 tracking-wide uppercase">Flux chronologique des points cumulés</span>
                    </div>
                  )}
                </GlassCard>
              </div>
            </div>
          )}

          {/* TAB 2: Scoring tables grid */}
          {activeTab === 'scores' && (
            <GlassCard className="p-0 overflow-hidden">
              <div className="p-4 border-b border-glass-border/10 flex justify-between items-center bg-bg-surface/50">
                <h3 className="font-display font-black text-xs text-text-primary uppercase tracking-wide">
                  HISTORIQUE COMPLET DES SESSIONS DE SCORING
                </h3>
              </div>

              {scores.length === 0 ? (
                <div className="p-8 text-center text-xs text-text-muted italic">
                  Aucun point de session n'a encore été attribué à cet élève lors d'un Vendredi.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-sans text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-glass-border/15 text-[10px] text-text-muted font-display uppercase tracking-widest font-semibold bg-bg-space/50">
                        <th className="py-2.5 px-4">Date</th>
                        <th className="py-2.5 px-2 text-center">Prés.</th>
                        <th className="py-2.5 px-2 text-center">Ponct.</th>
                        <th className="py-2.5 px-2 text-center">Bib.</th>
                        <th className="py-2.5 px-2 text-center">Vers.</th>
                        <th className="py-2.5 px-2 text-center">Foul.</th>
                        <th className="py-2.5 px-2 text-center">Bibl.</th>
                        <th className="py-2.5 px-2 text-center">Conduct.</th>
                        <th className="py-2.5 px-2 text-center">Visit.</th>
                        <th className="py-2.5 px-4 text-right">Points</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-glass-border/10">
                      {scores.map(score => (
                        <tr key={score.id} className="hover:bg-glass-bg/10 text-text-primary font-medium">
                          <td className="py-3 px-4 font-semibold text-primary">{score.session_date}</td>
                          <td className="py-3 px-2 text-center">{score.is_present ? '✓' : '—'}</td>
                          <td className="py-3 px-2 text-center">{score.is_punctual ? '✓' : '—'}</td>
                          <td className="py-3 px-2 text-center">{score.brought_bible ? '✓' : '—'}</td>
                          <td className="py-3 px-2 text-center">{score.recited_verse ? '✓' : '—'}</td>
                          <td className="py-3 px-2 text-center">{score.wore_scarf ? '✓' : '—'}</td>
                          <td className="py-3 px-2 text-center">{score.is_clean ? '✓' : '—'}</td>
                          <td className="py-3 px-2 text-center">{score.good_conduct ? '✓' : '—'}</td>
                          <td className="py-3 px-2 text-center font-bold text-amber-400">{score.visitor_count || '—'}</td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">+{score.session_score} pts</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </GlassCard>
          )}

          {/* TAB 3: Rank History Timelines */}
          {activeTab === 'timeline' && (
            <GlassCard className="space-y-4">
              <h3 className="font-display font-black text-xs text-text-primary uppercase tracking-wider border-b border-glass-border/10 pb-2">
                HISTORIQUE DE PROMOTIONS DE GRADES MILITAIRES
              </h3>

              {promotions.length === 0 ? (
                <p className="text-xs text-text-muted italic p-4 text-center">Aucun grade historique validé sur cette fiche d'élève pour le moment.</p>
              ) : (
                <div className="relative border-l border-glass-border/40 ml-4 pl-6 space-y-6 pt-2 pb-2">
                  {promotions.map(promo => (
                    <div key={promo.id} className="relative text-xs">
                      {/* Timeline handle ring */}
                      <span className="absolute -left-[31px] top-1 w-4.5 h-4.5 bg-amber-500 border-2 border-bg-surface rounded-full flex items-center justify-center">
                        <Award className="w-2.5 h-2.5 text-bg-space" />
                      </span>

                      <div className="space-y-1 text-left">
                        <span className="font-semibold text-text-primary block text-sm">
                          {promo.previous_rank} → <strong className="text-amber-400 font-display">{promo.new_rank}</strong>
                        </span>
                        <span className="text-text-muted block text-[10px]">
                          Evalué et validé par : {promo.verified_by_name} le {new Date(promo.promoted_at).toLocaleDateString('fr-FR')}
                        </span>
                        {promo.notes && (
                          <span className="p-2 bg-bg-space block rounded border border-glass-border/10 text-xs italic mt-2 text-text-muted">
                            "{promo.notes}"
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          )}

          {/* TAB 4: Prerequisites list verification checklists */}
          {activeTab === 'prereq' && prerequisites && (
            <GlassCard>
              <PrerequisiteChecklist
                prerequisites={prerequisites}
                gatewayCleared={child.gateway_cleared}
                onCheckChange={handlePrereqChange}
                onClearGateway={() => setGatewayConfirmOpen(true)}
                disabled={savingStatus}
              />
            </GlassCard>
          )}
        </div>
      </main>

      {/* Confirmation validation Modals */}
      <ConfirmModal
        isOpen={promoteConfirmOpen}
        title="Promouvoir l'élève au grade supérieur"
        message={`Confirmez-vous avoir entendu ${child.full_name} réciter sans faute le verset biblique requis ? Grade accordé : ${nextRank?.name}`}
        confirmText="Confirmer et élever"
        onConfirm={handleConfirmPromotion}
        onCancel={() => setPromoteConfirmOpen(false)}
      />

      <ConfirmModal
        isOpen={gatewayConfirmOpen}
        title="Admission officielle d'un recrut"
        message={`Confirmez-vous que ${child.full_name} a accompli avec brio chacun des 4 prérequis ministériels ? Ceci en fera un Astronaute Officiel éligible aux sessions de récolte de scores.`}
        confirmText="Confirmer l'Astronaute"
        onConfirm={handleClearGateway}
        onCancel={() => setGatewayConfirmOpen(false)}
      />
    </div>
  );
};
