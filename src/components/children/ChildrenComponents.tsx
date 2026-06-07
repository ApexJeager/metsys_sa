/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Award, ShieldAlert, CheckCircle2, UserCheck, Star, Sparkles, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Child, Prerequisites } from '../../types.js';
import { GroupBadge, ClassBadge, RankBadge, PointsDisplay } from '../ui/BadgeComponents.js';
import { GlassCard } from '../ui/FeedbackComponents.js';

// ── CHILD CARD COMPONENT (ROSTER) ──────────────────────
interface ChildCardProps {
  child: Child;
  onClick: () => void;
  className?: string;
}

export const ChildCard: React.FC<ChildCardProps> = ({ child, onClick, className = "" }) => {
  return (
    <GlassCard
      id={`child-card-${child.id}`}
      onClick={onClick}
      className={`relative h-full flex flex-col justify-between hover:scale-[1.01] hover:border-amber-500/30 transition-transform ${
        child.eligible_for_promotion ? 'border-amber-500/50 gold-pulse-box' : ''
      } ${className}`}
    >
      {/* Upper info */}
      <div className="space-y-3">
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-sans font-semibold text-text-primary text-base leading-tight">
            {child.full_name}
          </h3>
          {child.gateway_cleared ? (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 font-medium border border-emerald-500/20">
              Astronaute ✓
            </span>
          ) : (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 font-medium border border-amber-500/20">
              En attente
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <ClassBadge classNameVal={child.class} />
          <GroupBadge color={child.group_color} />
        </div>
      </div>

      {/* Ranks and points indicators */}
      <div className="mt-5 pt-3 border-t border-glass-border/10 flex justify-between items-center bg-bg-space/30 p-2.5 rounded-lg">
        <RankBadge rankName={child.current_rank} />
        <PointsDisplay points={child.grand_total} size="sm" />
      </div>

      {/* Promotion banner overlay */}
      {child.eligible_for_promotion && (
        <span className="absolute top-2 right-2 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
        </span>
      )}
    </GlassCard>
  );
};

// ── PREREQUISITE CHECKLIST COMPONENT ─────────────────────
interface PrerequisiteChecklistProps {
  prerequisites: Prerequisites;
  gatewayCleared: boolean;
  onCheckChange: (fields: Partial<Prerequisites>) => void;
  onClearGateway: () => void;
  disabled?: boolean;
}

export const PrerequisiteChecklist: React.FC<PrerequisiteChecklistProps> = ({
  prerequisites,
  gatewayCleared,
  onCheckChange,
  onClearGateway,
  disabled = false
}) => {
  const requirementsCount = 
    (prerequisites.consecutive_fridays_count >= 3 ? 1 : 0) +
    (prerequisites.motto_recited ? 1 : 0) +
    (prerequisites.timothy_verse ? 1 : 0) +
    (prerequisites.new_testament_books ? 1 : 0);

  const allMet = requirementsCount === 4;

  const toggleCheck = (field: keyof Prerequisites, val: boolean) => {
    if (disabled || gatewayCleared) return;
    onCheckChange({ [field]: val });
  };

  const handleFridayCount = (val: number) => {
    if (disabled || gatewayCleared) return;
    onCheckChange({ consecutive_fridays_count: Math.min(3, Math.max(0, val)) });
  };

  return (
    <div id="prerequisite-checklist-panel" className="space-y-6">
      <div className="flex justify-between items-center border-b border-glass-border/20 pb-4">
        <div>
          <h3 className="font-display font-bold text-lg text-text-primary">Validation de l'Astronaute</h3>
          <p className="text-xs text-text-muted mt-0.5">L'intégration officielle d'un nouveau recrut</p>
        </div>
        <div className="text-center bg-bg-space/50 px-3 py-1 rounded border border-glass-border/40">
          <span className="block text-2xl font-mono font-bold text-amber-400">{requirementsCount}/4</span>
          <span className="text-[9px] text-text-muted font-semibold uppercase">Complétés</span>
        </div>
      </div>

      <div className="space-y-3">
        {/* Requirement 1: Attendance */}
        <div className="flex items-start gap-3 p-4 border border-glass-border/20 bg-bg-surface/30 rounded-xl relative">
          <input
            type="checkbox"
            checked={prerequisites.consecutive_fridays_count >= 3}
            readOnly
            disabled
            className="w-4.5 h-4.5 rounded text-emerald-500 border-glass-border focus:ring-emerald-500 mt-0.5"
          />
          <div className="flex-1">
            <span className="block text-sm font-semibold text-text-primary">Présence consécutive</span>
            <span className="block text-xs text-text-muted mt-1">Exigence : Présent lors de 3 sessions de Vendredi.</span>
            
            {!gatewayCleared && (
              <div className="flex gap-2 items-center mt-3">
                <button
                  type="button"
                  onClick={() => handleFridayCount(prerequisites.consecutive_fridays_count - 1)}
                  className="px-2.5 py-1 border border-glass-border/40 rounded text-xs hover:bg-glass-bg font-bold"
                >
                  -
                </button>
                <span className="font-mono text-sm px-3 py-0.5 bg-bg-space/60 rounded border border-glass-border/30 font-bold">
                  {prerequisites.consecutive_fridays_count} / 3
                </span>
                <button
                  type="button"
                  onClick={() => handleFridayCount(prerequisites.consecutive_fridays_count + 1)}
                  className="px-2.5 py-1 border border-glass-border/40 rounded text-xs hover:bg-glass-bg font-bold"
                >
                  +
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Requirement 2: Motto */}
        <label className="flex items-start gap-3 p-4 border border-glass-border/20 bg-bg-surface/30 rounded-xl cursor-pointer hover:border-primary/30 transition">
          <input
            type="checkbox"
            checked={prerequisites.motto_recited}
            disabled={disabled || gatewayCleared}
            onChange={(e) => toggleCheck('motto_recited', e.target.checked)}
            className="w-4.5 h-4.5 rounded text-emerald-500 border-glass-border focus:ring-emerald-500 mt-0.5"
          />
          <div>
            <span className="block text-sm font-semibold text-text-primary">Récitation de la devise</span>
            <span className="block text-xs text-text-muted mt-0.5">Devise : "Pour Christ et Son Royaume."</span>
          </div>
        </label>

        {/* Requirement 3: Verse */}
        <label className="flex items-start gap-3 p-4 border border-glass-border/20 bg-bg-surface/30 rounded-xl cursor-pointer hover:border-primary/30 transition">
          <input
            type="checkbox"
            checked={prerequisites.timothy_verse}
            disabled={disabled || gatewayCleared}
            onChange={(e) => toggleCheck('timothy_verse', e.target.checked)}
            className="w-4.5 h-4.5 rounded text-emerald-500 border-glass-border focus:ring-emerald-500 mt-0.5"
          />
          <div>
            <span className="block text-sm font-semibold text-text-primary">Récitation de 2 Timothée 2:16</span>
            <span className="block text-xs text-text-muted mt-0.5">"Prêche la parole, insiste en toute occasion, favorable ou non..."</span>
          </div>
        </label>

        {/* Requirement 4: Books */}
        <label className="flex items-start gap-3 p-4 border border-glass-border/20 bg-bg-surface/30 rounded-xl cursor-pointer hover:border-primary/30 transition">
          <input
            type="checkbox"
            checked={prerequisites.new_testament_books}
            disabled={disabled || gatewayCleared}
            onChange={(e) => toggleCheck('new_testament_books', e.target.checked)}
            className="w-4.5 h-4.5 rounded text-emerald-500 border-glass-border focus:ring-emerald-500 mt-0.5"
          />
          <div>
            <span className="block text-sm font-semibold text-text-primary">Livres du Nouveau Testament</span>
            <span className="block text-xs text-text-muted mt-0.5">Citer dans l'ordre les 27 livres du NT sans hésitation.</span>
          </div>
        </label>
      </div>

      {/* Gateway cleared / confirmation banners */}
      {gatewayCleared ? (
        <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex gap-3 text-emerald-300 items-start">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block">Astronaute officiel</span>
            <span className="text-xs block mt-1">Cet enfant a complété sa phase d'intégration avec succès et apparaît maintenant dans les sessions de notation active.</span>
          </div>
        </div>
      ) : allMet ? (
        <button
          type="button"
          onClick={onClearGateway}
          className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2"
        >
          <UserCheck className="w-5 h-5 border-white" />
          Confirmer et activer l'Astronaute
        </button>
      ) : (
        <div className="p-4 rounded-xl border border-glass-border/40 bg-bg-space/40 flex gap-3 text-text-muted items-start">
          <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold block text-xs">Phases réglementaires d'intégration</span>
            <span className="text-[11px] block mt-0.5">Tous les critères doivent être cochés par un Pilote avant de pouvoir activer l'admission et de commencer le scoring.</span>
          </div>
        </div>
      )}
    </div>
  );
};

// ── PROMOTION CARD ACTION ────────────────────────────────
interface PromotionCardProps {
  childName: string;
  nextRankName: string;
  scripture: string;
  onVerify: () => void;
  disabled?: boolean;
}

export const PromotionCard: React.FC<PromotionCardProps> = ({
  childName,
  nextRankName,
  scripture,
  onVerify,
  disabled = false
}) => {
  return (
    <div
      id="promotion-card"
      className="p-6 rounded-xl border border-amber-500/50 bg-gradient-to-r from-amber-500/5 to-amber-700/15 gold-pulse-box text-left space-y-4"
    >
      <div className="flex gap-2.5 items-start">
        <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
          <Award className="w-7 h-7 animate-bounce" />
        </div>
        <div>
          <h4 className="font-display font-bold text-base text-amber-300"> Promotion Spatiale Disponible !</h4>
          <p className="text-xs text-text-primary mt-1">
            <strong>{childName}</strong> s'est qualifié(e) grâce à son cumul de points. Évaluez son passage requis :
          </p>
        </div>
      </div>

      <div className="p-4 rounded-lg bg-bg-space/60 border border-amber-500/10">
        <span className="block text-[10px] uppercase tracking-wider font-semibold text-amber-500 font-display">Passage à réciter :</span>
        <span className="block text-xs text-amber-100 font-medium italic mt-2 leading-relaxed">
          {scripture}
        </span>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onVerify}
        className="w-full h-11 rounded-lg bg-amber-500 hover:bg-amber-600 text-bg-space font-bold font-display text-xs tracking-wide shadow-md flex items-center justify-center gap-2 transition"
      >
        <Sparkles className="w-4 h-4 text-bg-space" />
        VÉRIFIER ET PROMOUVOIR AU RANG DE : {nextRankName.toUpperCase()}
      </button>
    </div>
  );
};

// ── CELEBRATION COMPONENT ───────────────────────────────
interface PromotionCelebrationProps {
  isVisible: boolean;
  childName: string;
  newRankName: string;
}

export const PromotionCelebration: React.FC<PromotionCelebrationProps> = ({
  isVisible,
  childName,
  newRankName
}) => {
  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    if (isVisible) {
      // Build dummy animation nodes
      const nodes = Array.from({ length: 40 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100 - 50, // width % offset
        y: Math.random() * 100 - 50, // height % offset
        size: Math.random() * 8 + 4,
        color: ['#4F8EF7', '#FFB344', '#22C55E', '#A78BFA', '#FB923C'][Math.floor(Math.random() * 5)],
        delay: Math.random() * 0.5
      }));
      setParticles(nodes);
    }
  }, [isVisible]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          id="promotion-celebration-container"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg-space/95 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Confetti Explosion representation */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {particles.map(p => (
              <motion.div
                key={p.id}
                className="absolute rounded-full"
                style={{
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                  left: '50%',
                  top: '50%',
                }}
                animate={{
                  x: [`0px`, `${p.x}vw`],
                  y: [`0px`, `${p.y}vh`],
                  opacity: [1, 1, 0],
                  scale: [1, 1.5, 0]
                }}
                transition={{
                  duration: 2.2,
                  delay: p.delay,
                  ease: 'easeOut'
                }}
              />
            ))}
          </div>

          {/* Central Radial Pulsing Glow */}
          <div className="relative text-center p-8 max-w-lg z-10 flex flex-col items-center">
            {/* Spinning Aura */}
            <motion.div
              className="absolute w-72 h-72 rounded-full bg-amber-500/20 filter blur-3xl -z-10"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            />

            <motion.div
              initial={{ scale: 0.3, y: 50, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: "spring", damping: 12, stiffness: 80 }}
              className="p-5 rounded-full bg-gradient-to-b from-amber-400/20 to-amber-600/30 border border-amber-500 shadow-2xl mb-6 relative"
            >
              <Award className="w-16 h-16 text-amber-400" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-500"></span>
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="font-display font-black text-3xl sm:text-4xl text-amber-400 uppercase tracking-tight"
            >
              PROMOTION !
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-text-primary text-xl font-bold mt-3"
            >
              {childName}
            </motion.p>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.6, duration: 0.4 }}
              className="h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent w-full my-4"
            />

            <motion.p
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8, type: "spring" }}
              className="text-sm text-text-muted"
            >
              Est officiellement élevé(e) au prestigieux rang de :
            </motion.p>

            <motion.h3
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, type: "spring" }}
              className="font-display font-black text-2xl text-amber-300 mt-2 filter drop-shadow"
            >
              {newRankName}
            </motion.h3>

            <div className="flex items-center gap-1.5 mt-4 text-xs text-text-muted justify-center bg-bg-surface/60 border border-glass-border/30 px-3 py-1 rounded">
              <Volume2 className="w-3.5 h-3.5 animate-bounce" />
              <span>Hymne de promotion ASBF en cours...</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
