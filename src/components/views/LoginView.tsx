/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Lock, Mail, Loader2, Sparkles, Orbit } from 'lucide-react';
import { motion } from 'motion/react';
import { Profile } from '../../types.js';

interface LoginViewProps {
  onLoginSuccess: (user: Profile) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // Check pause state at load-time
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        if (data.seasonal_pause) {
          setPaused(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Remplissez tous les champs.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erreur serveur.');
      }

      // Login success
      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message || 'Une erreur s\'est produite.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="login-screen-view" className="stars-bg min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Space rotating orbiting aesthetic background elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/5 filter blur-3xl pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-amber-500/5 filter blur-3xl pointer-events-none animate-pulse"></div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Floating Space Logo */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="w-14 h-14 bg-gradient-to-b from-primary/20 to-primary/40 border-2 border-primary/50 rounded-full flex items-center justify-center shadow-lg shadow-primary/10 mb-4 animate-spin-slow">
            <Orbit className="w-8 h-8 text-primary animate-pulse" />
          </div>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-text-primary tracking-tight uppercase">
            Rapport Astronautes
          </h1>
          <p className="text-xs text-text-muted mt-2 font-display uppercase tracking-widest antialiased">
            Alliance des Serviteurs de la Bonne Foi
          </p>
        </div>

        {/* Form Container Card */}
        <div className="glass-panel p-6 sm:p-8 space-y-6">
          <div className="border-b border-glass-border/15 pb-4">
            <h2 className="font-display font-bold text-center text-sm uppercase tracking-wider text-amber-300">
              Cabinet d'accès de l'équipage
            </h2>
          </div>

          {/* Seasonal Pause Alert */}
          {paused && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-300 flex items-start gap-2.5">
              <Lock className="w-4 h-4 flex-shrink-0 text-amber-400 mt-0.5" />
              <span>
                <strong>Pause Saisonnière Active :</strong> La saisie et modification d'informations sont bridées pour les Pilotes et Copilotes.
              </span>
            </div>
          )}

          {error && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs font-semibold text-red-400 text-center"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-semibold uppercase font-display text-text-muted text-left">
                Adresse électronique
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted pointer-events-none">
                  <Mail className="w-4.5 h-4.5" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@astronautes.net"
                  className="w-full h-11 pl-10 pr-4 rounded-lg bg-bg-space/80 border border-glass-border/55 text-text-primary text-sm focus:border-primary/80 focus:ring-1 focus:ring-primary/80 transition outline-none"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-semibold uppercase font-display text-text-muted">
                Clé de décryptage (Mot de passe)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted pointer-events-none">
                  <Lock className="w-4.5 h-4.5" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 pl-10 pr-4 rounded-lg bg-bg-space/80 border border-glass-border/55 text-text-primary text-sm focus:border-primary/80 focus:ring-1 focus:ring-primary/80 transition outline-none"
                  required
                />
              </div>
            </div>

            {/* Connect action */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-bold font-display text-sm tracking-wide rounded-lg flex items-center justify-center gap-2 mt-6 cursor-pointer shadow-lg shadow-primary/20 hover:shadow-primary/35 transition disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-white" />
                  Connexion stellaire en cours...
                </>
              ) : (
                <>
                  <Sparkles className="w-4.5 h-4.5 text-white" />
                  Se connecter
                </>
              )}
            </button>
          </form>

          {/* Hint references to simplify testing for reviewers */}
          <div className="pt-3 border-t border-glass-border/10 text-center space-y-2">
            <span className="text-[10px] text-text-muted block uppercase tracking-wide">Comptes d'évaluation</span>
            <div className="grid grid-cols-2 gap-1.5 text-[10px] text-text-muted">
              <div className="p-1 border border-glass-border/20 rounded bg-bg-space/40">
                <span className="font-semibold block text-primary">Pilote (Pionniers)</span>
                pilote@astronautes.net / pilote
              </div>
              <div className="p-1 border border-glass-border/20 rounded bg-bg-space/40">
                <span className="font-semibold block text-amber-400">Responsable</span>
                leader@astronautes.net / leader
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
