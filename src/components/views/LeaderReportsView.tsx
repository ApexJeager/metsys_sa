/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Calendar, Download, Filter, FileText, ArrowLeft, Loader2, Sparkles, AlertOctagon } from 'lucide-react';
import { motion } from 'motion/react';
import { Profile, WeeklyReport, ChildClass, GroupColor } from '../../types.js';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { ClassBadge, GroupBadge } from '../ui/BadgeComponents.js';
import { GlassCard } from '../ui/FeedbackComponents.js';

interface LeaderReportsProps {
  currentUser: Profile;
  onNavigate: (route: string) => void;
}

export const LeaderReportsView: React.FC<LeaderReportsProps> = ({ currentUser, onNavigate }) => {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [filterClass, setFilterClass] = useState<string>('Tous');
  const [filterGroup, setFilterGroup] = useState<string>('Tous');
  const [searchPilote, setSearchPilote] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/reports', {
          headers: { 'x-user-id': currentUser.id }
        });
        const data = await res.json();
        if (res.ok) {
          setReports(data.filter((r: any) => !r.is_draft));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  // Filter application
  const filteredReports = reports.filter(r => {
    const classMatch = filterClass === 'Tous' || r.class === filterClass;
    const groupMatch = filterGroup === 'Tous' || r.group_color === filterGroup;
    const nameMatch = !searchPilote || (r.submitted_by_name && r.submitted_by_name.toLowerCase().includes(searchPilote.toLowerCase()));
    return classMatch && groupMatch && nameMatch;
  });

  // Paginated application
  const totalPages = Math.ceil(filteredReports.length / itemsPerPage) || 1;
  const paginatedReports = filteredReports.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Heatmap helper color code
  const getHeatmapColor = (score: number) => {
    if (score <= 99) return 'bg-red-500/20 text-red-400 border border-red-500/30';
    if (score <= 174) return 'bg-amber-500/20 text-amber-300 border border-amber-500/30';
    return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
  };

  // PDF Generation via jsPDF
  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    doc.setFont("Orbitron", "bold");
    doc.setFontSize(20);
    doc.text("RAPPORT D'ACTIVITE ASBF ASTRONAUTES", 15, 20);
    
    doc.setFont("Inter", "normal");
    doc.setFontSize(10);
    doc.text(`Document d'archive officiel genere par ${currentUser.full_name} le ${new Date().toLocaleDateString('fr-FR')}`, 15, 28);
    
    doc.setDrawColor(79, 142, 247);
    doc.line(15, 32, 195, 32);

    let yOffset = 42;

    filteredReports.forEach((r, idx) => {
      if (yOffset > 250) {
        doc.addPage();
        yOffset = 20;
      }

      doc.setFont("Orbitron", "bold");
      doc.setFontSize(12);
      doc.text(`Session du ${r.session_date} — ${r.class} / Groupe ${r.group_color}`, 15, yOffset);
      
      doc.setFont("Inter", "normal");
      doc.setFontSize(10);
      doc.text(`Pilote encadrant : ${r.submitted_by_name}`, 15, yOffset + 6);
      doc.text(`Taux de presence : ${r.total_present} presents sur ${r.total_children} inscrits`, 15, yOffset + 12);
      doc.text(`Moyenne de session : ${Math.round(r.avg_session_score)} points`, 15, yOffset + 18);
      
      doc.text("Commentaires de leçon :", 15, yOffset + 25);
      doc.setFont("Inter", "italic");
      doc.text(r.qualitative_notes || "Aucune note", 20, yOffset + 31, { maxWidth: 170 });
      
      if (r.disciplinary_notes) {
        doc.setFont("Inter", "bold");
        doc.text("Alerte disciplinaire :", 15, yOffset + 43);
        doc.setFont("Inter", "normal");
        doc.text(r.disciplinary_notes, 20, yOffset + 49, { maxWidth: 170 });
        yOffset += 62;
      } else {
        yOffset += 45;
      }

      yOffset += 10;
    });

    doc.save(`Rapport-Astronautes-Archive-${new Date().toISOString().slice(0,10)}.pdf`);
    alert("L'exportation de l'archive au format PDF a été transmise au système de fichiers de votre navigateur !");
  };

  return (
    <div id="leader-reports-view" className="stars-bg min-h-screen pb-12">
      {/* Header bar */}
      <header className="sticky top-0 z-40 bg-bg-surface/90 border-b border-glass-border/30 backdrop-blur-md p-4 flex justify-between items-center">
        <button
          onClick={() => onNavigate('leader/dashboard')}
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-text-primary transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour Cockpit
        </button>

        <h1 className="font-display font-black text-sm text-amber-300 uppercase tracking-widest hidden sm:block">
          ARCHIVES & RAPPORTS CONSOLIDÉS
        </h1>

        <button
          onClick={handleExportPDF}
          disabled={filteredReports.length === 0}
          className="h-10 px-4 rounded-lg bg-primary hover:bg-primary/95 text-white font-bold font-display text-xs tracking-wider flex items-center gap-2 shadow shadow-primary/25 disabled:opacity-40 disabled:pointer-events-none"
        >
          <Download className="w-4 h-4 text-white" />
          EXPORTER TOUT EN PDF
        </button>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-8 text-left">
        
        {/* Filter bar container */}
        <div className="glass-panel p-5 grid grid-cols-1 md:grid-cols-4 gap-4 bg-opacity-70">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-muted uppercase font-display flex items-center gap-1">
              <Filter className="w-3 h-3 text-primary" />
              Filtrer par Classe
            </label>
            <select
              value={filterClass}
              onChange={(e) => { setFilterClass(e.target.value); setCurrentPage(1); }}
              className="w-full h-10 px-3 text-xs bg-bg-space border border-glass-border rounded text-text-primary outline-none focus:border-primary"
            >
              <option value="Tous">Toutes les classes</option>
              <option value="Pionniers">Pionniers</option>
              <option value="Explorateurs">Explorateurs</option>
              <option value="Aventuriers">Aventuriers</option>
              <option value="Aigles">Aigles</option>
            </select>
          </div>

          <div className="space-y-1.5 flex flex-col justify-end">
            <label className="text-xs font-semibold text-text-muted uppercase font-display select-none">Filtrer par Groupe</label>
            <select
              value={filterGroup}
              onChange={(e) => { setFilterGroup(e.target.value); setCurrentPage(1); }}
              className="w-full h-10 px-3 text-xs bg-bg-space border border-glass-border rounded text-text-primary outline-none focus:border-primary"
            >
              <option value="Tous">Tous les groupes</option>
              <option value="Jaune">Jaune</option>
              <option value="Bleu">Bleu</option>
              <option value="Vert">Vert</option>
              <option value="Rouge">Rouge</option>
            </select>
          </div>

          <div className="space-y-1.5 flex flex-col justify-end">
            <label className="text-xs font-semibold text-text-muted uppercase font-display">Recherche par Pilote</label>
            <input
              type="text"
              value={searchPilote}
              onChange={(e) => { setSearchPilote(e.target.value); setCurrentPage(1); }}
              placeholder="Saisissez un nom de pilote..."
              className="w-full h-10 px-3 text-xs bg-bg-space border border-glass-border rounded text-text-primary outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-col justify-end p-2 border border-glass-border/10 rounded-lg text-[10px] text-text-muted text-center italic">
            <span>Matrice de filtres active :</span>
            <span className="font-semibold text-text-primary mt-1">{filteredReports.length} rapports correspondants</span>
          </div>
        </div>

        {loading ? (
          <div className="h-64 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* HEATMAP CALENDAR VISUALIZER */}
            <GlassCard className="space-y-4">
              <div className="border-b border-glass-border/15 pb-2">
                <h4 className="font-display font-medium text-xs text-amber-400 uppercase tracking-widest">
                  HEATMAP DES ATTENDANCES ET PERFORMANCES HEBDOMADAIRES
                </h4>
              </div>

              {filteredReports.length === 0 ? (
                <p className="text-xs text-text-muted italic">Aucun point d'évaluation pour cette recherche.</p>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {filteredReports.slice(0, 31).reverse().map(r => ( // show last 31 sessions
                    <div
                      key={r.id}
                      className={`px-3 py-2 rounded-lg text-center font-mono ${getHeatmapColor(r.avg_session_score)} flex flex-col items-center justify-center min-w-[70px] cursor-pointer`}
                      title={`${r.class} × Equipe ${r.group_color} — Moyenne de score : ${Math.round(r.avg_session_score)} points`}
                    >
                      <span className="text-[10px] font-sans font-semibold text-text-muted block whitespace-nowrap">{r.session_date.slice(5)}</span>
                      <span className="text-base font-bold tracking-tight block mt-1">{Math.round(r.avg_session_score)}</span>
                      <span className="text-[8px] italic tracking-wide text-text-muted leading-tight mt-0.5">{r.total_present}P</span>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>

            {/* EXPANDABLE ACCORDIONS LIST REPRESENTATION */}
            <div className="space-y-4">
              <h3 className="font-display font-bold text-base text-text-primary uppercase tracking-wider">
                RAPPORTS SUBORDONNÉS ({filteredReports.length})
              </h3>

              {paginatedReports.length === 0 ? (
                <p className="text-xs text-text-muted italic">Aucun rapport qualitatif disponible pour ces filtres.</p>
              ) : (
                <div className="space-y-3.5">
                  {paginatedReports.map(report => (
                    <div key={report.id} className="glass-panel p-5 bg-opacity-40 space-y-4 relative">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-glass-border/10 pb-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-primary font-bold font-display text-sm">
                            <Calendar className="w-4 h-4 text-primary" />
                            Session du {report.session_date}
                          </div>
                          <p className="text-xs text-text-muted">Rapporteur : <strong>{report.submitted_by_name}</strong> le {new Date(report.submitted_at).toLocaleDateString('fr-FR')}</p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <ClassBadge classNameVal={report.class} />
                          <GroupBadge color={report.group_color} />
                        </div>
                      </div>

                      {/* Stat grid internal */}
                      <div className="grid grid-cols-3 gap-3 bg-bg-space/35 p-3 rounded-lg border border-glass-border/10 text-xs font-mono font-medium">
                        <div>
                          <span className="text-[10px] text-text-muted font-display block">Présences</span>
                          <span className="text-sm font-semibold text-emerald-300 block mt-0.5">{report.total_present} / {report.total_children} inscrits</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-text-muted font-display block">Moyenne</span>
                          <span className="text-sm font-semibold text-primary block mt-0.5">{Math.round(report.avg_session_score)} pts</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-text-muted font-display block">Assiduité</span>
                          <span className="text-sm font-semibold text-teal-300 block mt-0.5">
                            {report.total_children > 0 ? Math.round((report.total_present / report.total_children) * 100) : 0}%
                          </span>
                        </div>
                      </div>

                      {/* Lesson commentaries text block */}
                      <div className="space-y-1.5 text-xs text-text-primary text-left">
                        <span className="text-[10px] uppercase font-semibold text-text-muted font-display block">Notes de leçon</span>
                        <blockquote className="border-l bg-bg-surface/30 p-2.5 rounded text-text-primary italic leading-relaxed whitespace-pre-wrap">
                          "{report.qualitative_notes}"
                        </blockquote>
                      </div>

                      {/* Disciplinary notes */}
                      {report.disciplinary_notes && (
                        <div className="p-3 bg-amber-500/5 rounded border border-amber-500/20 text-xs text-amber-100 flex items-start gap-2">
                          <AlertOctagon className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="font-semibold block text-amber-300">Alerte Disciplinaire :</span>
                            <p className="mt-1 font-medium">{report.disciplinary_notes}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination indicators layout */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-glass-border/10 pt-4 mt-6">
                  <span className="text-xs text-text-muted">Page <strong>{currentPage}</strong> sur {totalPages}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      className="px-3 h-9 rounded border border-glass-border hover:bg-glass-bg text-xs font-semibold uppercase disabled:opacity-40"
                    >
                      Précédent
                    </button>
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      className="px-3 h-9 rounded border border-glass-border hover:bg-glass-bg text-xs font-semibold uppercase disabled:opacity-40"
                    >
                      Suivant
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
