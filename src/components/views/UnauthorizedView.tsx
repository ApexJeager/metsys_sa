/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

interface UnauthorizedViewProps {
  onNavigate: (route: string) => void;
}

export const UnauthorizedView: React.FC<UnauthorizedViewProps> = ({ onNavigate }) => {
  return (
    <div id="unauthorized-view" className="stars-bg min-h-screen flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="glass-panel p-8 max-w-md w-full text-center space-y-6"
      >
        <div className="w-16 h-16 bg-red-500/10 text-red-500 border border-red-500/20 rounded-full flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="font-display font-black text-2xl text-red-400 uppercase tracking-tight">
            ACCÈS NON AUTORISÉ
          </h1>
          <p className="text-sm text-text-muted leading-relaxed">
            Vous n'avez pas les permissions réglementaires nécessaires pour inspecter ou modifier cette section du Rapport des Astronautes.
          </p>
        </div>

        <button
          onClick={() => onNavigate('login')}
          className="inline-flex items-center gap-2 text-sm text-primary font-semibold hover:text-primary/80 transition mx-auto cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Retourner se connecter
        </button>
      </motion.div>
    </div>
  );
};
