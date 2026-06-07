/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { Profile, Child, Prerequisites, FridaySession, ScoreEntry, RankPromotion, WeeklyReport, SystemSetting } from './src/types.js';
import { SCORING_METRICS, computeSessionScore } from './src/constants.js';
import { getRankByPoints, isEligibleForPromotion, getNextRank } from './src/utils/rank-engine.js';

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'db.json');

app.use(express.json());

// IN-MEMORY / FILE STORAGE DATA STRUCTURE
interface DatabaseSchema {
  profiles: Profile[];
  children: Child[];
  prerequisites: Prerequisites[];
  friday_sessions: FridaySession[];
  score_entries: ScoreEntry[];
  rank_promotions: RankPromotion[];
  weekly_reports: WeeklyReport[];
  system_settings: SystemSetting[];
}

// Initial Core Seed Data
const DEFAULT_DB: DatabaseSchema = {
  profiles: [
    {
      id: 'dev-1',
      full_name: 'Gaston L\'Éclair',
      email: 'dev@astronautes.net',
      role: 'developer',
      assigned_class: null,
      assigned_group: null,
      is_active: true,
      created_at: new Date().toISOString()
    },
    {
      id: 'leader-1',
      full_name: 'Responsable Samuel',
      email: 'leader@astronautes.net',
      role: 'leader',
      assigned_class: null,
      assigned_group: null,
      is_active: true,
      created_at: new Date().toISOString()
    },
    {
      id: 'pilote-1',
      full_name: 'Frère Jean-Marc',
      email: 'pilote@astronautes.net',
      role: 'pilote',
      assigned_class: 'Pionniers',
      assigned_group: 'Jaune',
      is_active: true,
      created_at: new Date().toISOString()
    },
    {
      id: 'copilote-1',
      full_name: 'Sœur Émilie',
      email: 'copilote@astronautes.net',
      role: 'copilote',
      assigned_class: 'Pionniers',
      assigned_group: 'Jaune',
      is_active: true,
      created_at: new Date().toISOString()
    }
  ],
  children: [
    {
      id: 'child-1',
      full_name: 'Lucas Bernard',
      class: 'Pionniers',
      group_color: 'Jaune',
      is_active: true,
      gateway_cleared: true,
      current_rank: 'Astronaute 1e Classe',
      grand_total: 1350,
      joined_at: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
      created_by: 'pilote-1'
    },
    {
      id: 'child-2',
      full_name: 'Sarah Kovac',
      class: 'Pionniers',
      group_color: 'Jaune',
      is_active: true,
      gateway_cleared: true,
      current_rank: 'Astronaute 3e Classe',
      grand_total: 650,
      joined_at: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString(),
      created_by: 'pilote-1'
    },
    {
      id: 'child-3',
      full_name: 'Mathis Lefebvre',
      class: 'Pionniers',
      group_color: 'Jaune',
      is_active: true,
      gateway_cleared: true,
      current_rank: 'Pilote de Navette',
      grand_total: 2350,
      joined_at: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString(),
      created_by: 'pilote-1'
    },
    {
      id: 'child-4',
      full_name: 'Chloé Dubois',
      class: 'Pionniers',
      group_color: 'Jaune',
      is_active: true,
      gateway_cleared: false,
      current_rank: 'Recrue',
      grand_total: 0,
      joined_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
      created_by: 'pilote-1'
    },
    {
      id: 'child-5',
      full_name: 'Léo Martin',
      class: 'Explorateurs',
      group_color: 'Bleu',
      is_active: true,
      gateway_cleared: true,
      current_rank: 'Astronaute 3e Classe',
      grand_total: 420,
      joined_at: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
      created_by: 'dev-1'
    }
  ],
  prerequisites: [
    {
      id: 'prereq-1',
      child_id: 'child-1',
      consecutive_fridays_count: 3,
      motto_recited: true,
      timothy_verse: true,
      new_testament_books: true,
      gateway_unlocked_at: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: 'prereq-2',
      child_id: 'child-2',
      consecutive_fridays_count: 3,
      motto_recited: true,
      timothy_verse: true,
      new_testament_books: true,
      gateway_unlocked_at: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: 'prereq-3',
      child_id: 'child-3',
      consecutive_fridays_count: 3,
      motto_recited: true,
      timothy_verse: true,
      new_testament_books: true,
      gateway_unlocked_at: new Date(Date.now() - 50 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: 'prereq-4',
      child_id: 'child-4',
      consecutive_fridays_count: 2,
      motto_recited: true,
      timothy_verse: false,
      new_testament_books: false,
      gateway_unlocked_at: null
    },
    {
      id: 'prereq-5',
      child_id: 'child-5',
      consecutive_fridays_count: 3,
      motto_recited: true,
      timothy_verse: true,
      new_testament_books: true,
      gateway_unlocked_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
    }
  ],
  friday_sessions: [],
  score_entries: [],
  rank_promotions: [],
  weekly_reports: [],
  system_settings: [
    { key: 'seasonal_pause', value: 'false', updated_by: 'leader-1', updated_at: new Date().toISOString() },
    { key: 'current_season_year', value: '2026', updated_by: 'leader-1', updated_at: new Date().toISOString() }
  ]
};

// LOAD AND SAVE HELPERS
function loadDatabase(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf8');
      return DEFAULT_DB;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to load local file database, using memory-only defaults", err);
    return DEFAULT_DB;
  }
}

function saveDatabase(data: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error("Failed to save local file database", err);
  }
}

// Global state handle
let db = loadDatabase();

// MIDDLWARE FOR ROLE SCANDAL CHECKS AND SYSTEM PAUSE ENFORCEMENT
function getUserFromHeader(req: express.Request): Profile | null {
  const userId = req.headers['x-user-id'] as string;
  if (!userId) return null;
  const profile = db.profiles.find(p => p.id === userId && p.is_active);
  return profile || null;
}

// Scoping check middleware for pilote/copilote
function checkPiloteScope(user: Profile, child: Child | null, childClass?: string, groupColor?: string): boolean {
  if (user.role === 'developer' || user.role === 'leader') return true;
  if (child) {
    return child.class === user.assigned_class && child.group_color === user.assigned_group;
  }
  return childClass === user.assigned_class && groupColor === user.assigned_group;
}

// Verify that seasonal pause is active
function isPaused(): boolean {
  const setting = db.system_settings.find(s => s.key === 'seasonal_pause');
  return setting ? setting.value === 'true' : false;
}

// Endpoint: get general status check / seasonal pause status
app.get('/api/settings', (req, res) => {
  res.json({
    seasonal_pause: isPaused(),
    current_season_year: db.system_settings.find(s => s.key === 'current_season_year')?.value || '2026'
  });
});

// Authentication Endpoint (Password simulation is trivial since DB is for demonstrative/learning preview)
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Remplissez tous les champs.' });
  }

  // To keep login simple, password matches the role title or a common standard
  const user = db.profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }

  if (!user.is_active) {
    return res.status(403).json({ error: 'Votre compte a été désactivé.' });
  }

  // Simulation passwords checks
  const isMatch = (user.role === 'developer' && password === 'dev') ||
                  (user.role === 'leader' && password === 'leader') ||
                  (user.role === 'pilote' && password === 'pilote') ||
                  (user.role === 'copilote' && password === 'copilote') ||
                  password === 'admin' || password === 'pilote123';

  if (!isMatch) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }

  res.json({ user, seasonal_pause: isPaused() });
});

// GET USER INFO
app.get('/api/auth/profile', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user) return res.status(401).json({ error: 'Non authentifié' });
  res.json(user);
});

// ─────────────────────────────────────────────────────────────────────
// DEV CONTROL CENTER: Profile Management Section
// ─────────────────────────────────────────────────────────────────────
app.get('/api/profiles', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user || user.role !== 'developer') return res.status(403).json({ error: 'Accès refusé' });
  res.json(db.profiles);
});

app.post('/api/profiles', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user || user.role !== 'developer') return res.status(403).json({ error: 'Accès refusé' });

  const { full_name, email, role, assigned_class, assigned_group } = req.body;
  if (!full_name || !email || !role) {
    return res.status(400).json({ error: 'Champs obligatoires manquants.' });
  }

  if (db.profiles.some(p => p.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: 'Cet email est déjà utilisé.' });
  }

  const newProfile: Profile = {
    id: 'user-' + Math.random().toString(36).substr(2, 9),
    full_name,
    email,
    role,
    assigned_class: (role === 'pilote' || role === 'copilote') ? assigned_class : null,
    assigned_group: (role === 'pilote' || role === 'copilote') ? assigned_group : null,
    is_active: true,
    created_at: new Date().toISOString()
  };

  db.profiles.push(newProfile);
  saveDatabase(db);
  res.status(201).json(newProfile);
});

app.put('/api/profiles/:id', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user || user.role !== 'developer') return res.status(403).json({ error: 'Accès refusé' });

  const profileIndex = db.profiles.findIndex(p => p.id === req.params.id);
  if (profileIndex === -1) return res.status(404).json({ error: 'Utilisateur non trouvé' });

  const { full_name, role, assigned_class, assigned_group, is_active } = req.body;
  const currentProfile = db.profiles[profileIndex];

  db.profiles[profileIndex] = {
    ...currentProfile,
    full_name: full_name !== undefined ? full_name : currentProfile.full_name,
    role: role !== undefined ? role : currentProfile.role,
    assigned_class: (role === 'pilote' || role === 'copilote') ? assigned_class : null,
    assigned_group: (role === 'pilote' || role === 'copilote') ? assigned_group : null,
    is_active: is_active !== undefined ? is_active : currentProfile.is_active,
  };

  saveDatabase(db);
  res.json(db.profiles[profileIndex]);
});

// Toggle status helper
app.post('/api/profiles/:id/toggle-status', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user || user.role !== 'developer') return res.status(403).json({ error: 'Accès refusé' });

  const profileIndex = db.profiles.findIndex(p => p.id === req.params.id);
  if (profileIndex === -1) return res.status(404).json({ error: 'Utilisateur non trouvé' });

  db.profiles[profileIndex].is_active = !db.profiles[profileIndex].is_active;
  saveDatabase(db);
  res.json(db.profiles[profileIndex]);
});


// ─────────────────────────────────────────────────────────────────────
// LEADER DASHBOARD & GLOBAL CONTROLS
// ─────────────────────────────────────────────────────────────────────
app.post('/api/settings/seasonal-pause', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user || user.role !== 'leader') return res.status(403).json({ error: 'Accès refusé' });

  const { value } = req.body; // 'true' or 'false'
  if (value !== 'true' && value !== 'false') {
    return res.status(400).json({ error: 'Valeur incorrecte de pause.' });
  }

  const idx = db.system_settings.findIndex(s => s.key === 'seasonal_pause');
  if (idx !== -1) {
    db.system_settings[idx].value = value;
    db.system_settings[idx].updated_by = user.id;
    db.system_settings[idx].updated_at = new Date().toISOString();
  } else {
    db.system_settings.push({ key: 'seasonal_pause', value, updated_by: user.id, updated_at: new Date().toISOString() });
  }

  saveDatabase(db);
  res.json({ success: true, seasonal_pause: value === 'true' });
});

// Master Overrides Route
app.post('/api/leader/override', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user || user.role !== 'leader') return res.status(403).json({ error: 'Accès refusé' });

  const { action, child_id, session_id, reason, data } = req.body;
  if (!reason) {
    return res.status(400).json({ error: 'Le motif de la modification est obligatoire.' });
  }

  const childIndex = db.children.findIndex(c => c.id === child_id);
  if (childIndex === -1) return res.status(404).json({ error: 'Enfant non trouvé.' });

  if (action === 'override_score') {
    // Modify deep score metrics for a session
    const entryIndex = db.score_entries.findIndex(s => s.session_id === session_id && s.child_id === child_id);
    if (entryIndex === -1) {
      return res.status(404).json({ error: 'Aucun enregistrement de score trouvé pour cette session.' });
    }

    const original = db.score_entries[entryIndex];
    const updated = {
      ...original,
      ...data, // includes is_present, is_punctual, etc.
    };
    updated.session_score = computeSessionScore(updated);
    db.score_entries[entryIndex] = updated;

    // Recalculate child's grand total
    const childScores = db.score_entries.filter(s => s.child_id === child_id);
    const newTotal = childScores.reduce((acc, score) => acc + score.session_score, 0);
    db.children[childIndex].grand_total = newTotal;

    saveDatabase(db);
    return res.json({ child: db.children[childIndex], score_entry: updated });

  } else if (action === 'override_total') {
    // directly replace cumulative points
    const newTotal = parseInt(data.grand_total, 10);
    if (isNaN(newTotal) || newTotal < 0) {
      return res.status(400).json({ error: 'Score total invalide.' });
    }

    db.children[childIndex].grand_total = newTotal;
    saveDatabase(db);
    return res.json({ child: db.children[childIndex] });

  } else if (action === 'reassign_team') {
    const { class: newClass, group: newGroup } = data;
    if (!newClass || !newGroup) return res.status(400).json({ error: 'Classe et équipe requis.' });

    db.children[childIndex].class = newClass;
    db.children[childIndex].group_color = newGroup;
    saveDatabase(db);
    return res.json({ child: db.children[childIndex] });
  }

  res.status(400).json({ error: 'Action non reconnue.' });
});


// ─────────────────────────────────────────────────────────────────────
// CHILDREN ROSTER & PROMOTIONS (Pilote Scope)
// ─────────────────────────────────────────────────────────────────────
app.get('/api/children', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user) return res.status(401).json({ error: 'Non authentifié.' });

  let results = db.children.filter(c => c.is_active);

  // Apply scope guard if pilote or copilote
  if (user.role === 'pilote' || user.role === 'copilote') {
    results = results.filter(c => c.class === user.assigned_class && c.group_color === user.assigned_group);
  }

  // Derive client side eligibility flags
  const hydrated = results.map(c => {
    return {
      ...c,
      eligible_for_promotion: isEligibleForPromotion(c.grand_total, c.current_rank)
    };
  });

  res.json(hydrated);
});

app.post('/api/children', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user) return res.status(401).json({ error: 'Non authentifié.' });
  if (isPaused() && (user.role === 'pilote' || user.role === 'copilote')) {
    return res.status(403).json({ error: 'Application en pause — aucune saisie possible actuellement.' });
  }

  const { full_name } = req.body;
  if (!full_name) {
    return res.status(400).json({ error: 'Le nom complet est obligatoire.' });
  }

  const targetClass = user.role === 'pilote' || user.role === 'copilote' ? user.assigned_class : req.body.class;
  const targetGroup = user.role === 'pilote' || user.role === 'copilote' ? user.assigned_group : req.body.group_color;

  if (!targetClass || !targetGroup) {
    return res.status(400).json({ error: 'Classe et groupe obligatoires.' });
  }

  const childId = 'child-' + Math.random().toString(36).substr(2, 9);
  const newChild: Child = {
    id: childId,
    full_name,
    class: targetClass,
    group_color: targetGroup,
    is_active: true,
    gateway_cleared: false,
    current_rank: 'Recrue',
    grand_total: 0,
    joined_at: new Date().toISOString(),
    created_by: user.id
  };

  const newPrereq: Prerequisites = {
    id: 'prereq-' + Math.random().toString(36).substr(2, 9),
    child_id: childId,
    consecutive_fridays_count: 0,
    motto_recited: false,
    timothy_verse: false,
    new_testament_books: false,
    gateway_unlocked_at: null
  };

  db.children.push(newChild);
  db.prerequisites.push(newPrereq);
  saveDatabase(db);

  res.status(201).json(newChild);
});

app.get('/api/children/:id', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user) return res.status(401).json({ error: 'Non authentifié.' });

  const child = db.children.find(c => c.id === req.params.id);
  if (!child) return res.status(404).json({ error: 'Enfant non trouvé.' });

  if (!checkPiloteScope(user, child)) {
    return res.status(403).json({ error: 'Accès non autorisé.' });
  }

  const prereq = db.prerequisites.find(p => p.child_id === child.id);
  const promotions = db.rank_promotions.filter(p => p.child_id === child.id);
  const scores = db.score_entries
    .filter(s => s.child_id === child.id)
    .map(score => {
      const session = db.friday_sessions.find(fs => fs.id === score.session_id);
      return {
        ...score,
        session_date: session ? session.session_date : 'N/A'
      };
    })
    .sort((a,b) => b.session_date.localeCompare(a.session_date));

  // Determine cumulative scoring total up to respective session for timeline charts
  let currentTotal = 0;
  const sortedScoresFromOldest = [...scores].reverse().map(score => {
    currentTotal += score.session_score;
    return {
      ...score,
      cumulative_at_date: currentTotal
    };
  });

  res.json({
    child: {
      ...child,
      eligible_for_promotion: isEligibleForPromotion(child.grand_total, child.current_rank)
    },
    prerequisites: prereq || null,
    promotions: promotions.map(p => {
      const author = db.profiles.find(u => u.id === p.verified_by);
      return {
        ...p,
        verified_by_name: author ? author.full_name : 'Pilote'
      };
    }),
    scores: sortedScoresFromOldest.reverse() // returns newest first for the history list
  });
});

// Update standard prerequisites checklist
app.put('/api/children/:id/prerequisites', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user) return res.status(401).json({ error: 'Non authentifié.' });
  if (isPaused() && (user.role === 'pilote' || user.role === 'copilote')) {
    return res.status(403).json({ error: 'Application en pause — aucune saisie possible actuellement.' });
  }

  const child = db.children.find(c => c.id === req.params.id);
  if (!child) return res.status(404).json({ error: 'Enfant non trouvé.' });

  if (!checkPiloteScope(user, child)) {
    return res.status(403).json({ error: 'Accès non autorisé.' });
  }

  const prereqIndex = db.prerequisites.findIndex(p => p.child_id === child.id);
  if (prereqIndex === -1) return res.status(404).json({ error: 'Prérequis introuvables.' });

  const { consecutive_fridays_count, motto_recited, timothy_verse, new_testament_books } = req.body;
  const original = db.prerequisites[prereqIndex];

  const updatedPrereq: Prerequisites = {
    ...original,
    consecutive_fridays_count: consecutive_fridays_count !== undefined ? parseInt(consecutive_fridays_count, 10) : original.consecutive_fridays_count,
    motto_recited: motto_recited !== undefined ? motto_recited : original.motto_recited,
    timothy_verse: timothy_verse !== undefined ? timothy_verse : original.timothy_verse,
    new_testament_books: new_testament_books !== undefined ? new_testament_books : original.new_testament_books,
  };

  // Autodetect gateway unlocked condition
  const allMet = updatedPrereq.consecutive_fridays_count >= 3 &&
                 updatedPrereq.motto_recited &&
                 updatedPrereq.timothy_verse &&
                 updatedPrereq.new_testament_books;

  if (allMet && !original.gateway_unlocked_at) {
    updatedPrereq.gateway_unlocked_at = new Date().toISOString();
  } else if (!allMet) {
    updatedPrereq.gateway_unlocked_at = null;
  }

  db.prerequisites[prereqIndex] = updatedPrereq;
  saveDatabase(db);
  res.json(updatedPrereq);
});

// Officially confirm Gateway clearance
app.post('/api/children/:id/clear-gateway', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user) return res.status(401).json({ error: 'Non authentifié.' });
  if (isPaused() && (user.role === 'pilote' || user.role === 'copilote')) {
    return res.status(403).json({ error: 'Application en pause — aucune saisie possible actuellement.' });
  }

  const childIndex = db.children.findIndex(c => c.id === req.params.id);
  if (childIndex === -1) return res.status(404).json({ error: 'Enfant non trouvé.' });

  const child = db.children[childIndex];
  if (!checkPiloteScope(user, child)) {
    return res.status(403).json({ error: 'Accès non autorisé.' });
  }

  const prereq = db.prerequisites.find(p => p.child_id === child.id);
  if (!prereq) return res.status(404).json({ error: 'Prérequis introuvables.' });

  const allMet = prereq.consecutive_fridays_count >= 3 &&
                 prereq.motto_recited &&
                 prereq.timothy_verse &&
                 prereq.new_testament_books;

  if (!allMet) {
    return res.status(400).json({ error: 'Tous les prérequis ne sont pas remplis.' });
  }

  db.children[childIndex].gateway_cleared = true;
  db.children[childIndex].current_rank = 'Recrue'; // start as recruiter once gateway cleared
  saveDatabase(db);

  res.json({ success: true, child: db.children[childIndex] });
});

// LOCK IN RANK PROMOTION
app.post('/api/children/:id/promote', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user) return res.status(401).json({ error: 'Non authentifié.' });
  if (isPaused() && (user.role === 'pilote' || user.role === 'copilote')) {
    return res.status(403).json({ error: 'Application en pause — aucune saisie possible actuellement.' });
  }

  const childIndex = db.children.findIndex(c => c.id === req.params.id);
  if (childIndex === -1) return res.status(404).json({ error: 'Enfant non trouvé.' });

  const child = db.children[childIndex];
  if (!checkPiloteScope(user, child)) {
    return res.status(403).json({ error: 'Accès non autorisé.' });
  }

  if (!isEligibleForPromotion(child.grand_total, child.current_rank)) {
    return res.status(400).json({ error: 'Cet enfant n\'est pas encore éligible pour le rang suivant.' });
  }

  const nextRank = getNextRank(child.current_rank);
  if (!nextRank) return res.status(400).json({ error: 'Rang maximum déjà atteint.' });

  const previous_rank = child.current_rank;
  db.children[childIndex].current_rank = nextRank.name;

  const promotionRecord: RankPromotion = {
    id: 'promotion-' + Math.random().toString(36).substr(2, 9),
    child_id: child.id,
    previous_rank,
    new_rank: nextRank.name,
    promoted_at: new Date().toISOString(),
    verified_by: user.id,
    notes: req.body.notes || null,
  };

  db.rank_promotions.push(promotionRecord);
  saveDatabase(db);

  res.json({
    success: true,
    child: db.children[childIndex],
    promotion: promotionRecord
  });
});


// ─────────────────────────────────────────────────────────────────────
// FRIDAY SCORING SESSIONS
// ─────────────────────────────────────────────────────────────────────
app.get('/api/sessions/current', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user) return res.status(401).json({ error: 'Non authentifié.' });

  if (user.role !== 'pilote' && user.role !== 'copilote') {
    return res.status(403).json({ error: 'Réservé aux Pilotes/Copilotes.' });
  }

  // Session date calculation code. Usually friday, but support today if non-friday testing
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const sessionDateString = `${year}-${month}-${day}`;

  // Find or create session row
  let session = db.friday_sessions.find(
    s => s.session_date === sessionDateString &&
         s.class === user.assigned_class &&
         s.group_color === user.assigned_group
  );

  if (!session) {
    session = {
      id: 'session-' + Math.random().toString(36).substr(2, 9),
      session_date: sessionDateString,
      class: user.assigned_class!,
      group_color: user.assigned_group!,
      conducted_by: user.id,
      created_at: new Date().toISOString()
    };
    db.friday_sessions.push(session);
    saveDatabase(db);
  }

  // Find matching active children (Only those cleared by Gateway)
  const scorableChildren = db.children.filter(
    c => c.is_active &&
         c.gateway_cleared &&
         c.class === user.assigned_class &&
         c.group_color === user.assigned_group
  );

  // Load or construct score entries
  const currentEntries: ScoreEntry[] = [];
  scorableChildren.forEach(child => {
    let entry = db.score_entries.find(se => se.session_id === session!.id && se.child_id === child.id);
    if (!entry) {
      entry = {
        id: 'score-' + Math.random().toString(36).substr(2, 9),
        session_id: session!.id,
        child_id: child.id,
        is_present: false,
        is_punctual: false,
        brought_bible: false,
        recited_verse: false,
        wore_scarf: false,
        is_clean: false,
        good_conduct: false,
        visitor_count: 0,
        session_score: 0,
        created_at: new Date().toISOString()
      };
      db.score_entries.push(entry);
    }
    currentEntries.push(entry);
  });

  saveDatabase(db);

  res.json({
    session,
    entries: currentEntries,
    children: scorableChildren.map(c => ({
      ...c,
      eligible_for_promotion: isEligibleForPromotion(c.grand_total, c.current_rank)
    }))
  });
});

// Update single score entry in the session list
app.put('/api/score-entries/:id', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user) return res.status(401).json({ error: 'Non authentifié.' });
  if (isPaused() && (user.role === 'pilote' || user.role === 'copilote')) {
    return res.status(403).json({ error: 'Application en pause — aucune saisie possible actuellement.' });
  }

  const scoreIndex = db.score_entries.findIndex(se => se.id === req.params.id);
  if (scoreIndex === -1) return res.status(404).json({ error: 'Option de notation introuvable.' });

  const originalScore = db.score_entries[scoreIndex];
  const session = db.friday_sessions.find(s => s.id === originalScore.session_id);
  if (!session) return res.status(404).json({ error: 'Session non trouvée.' });

  // Security checks
  if (!checkPiloteScope(user, null, session.class, session.group_color)) {
    return res.status(403).json({ error: 'Accès non autorisé à cette équipe.' });
  }

  const updatedScore = {
    ...originalScore,
    ...req.body // matches partial checkboxes + visitor_count
  };

  // calculate and save score
  updatedScore.session_score = computeSessionScore(updatedScore);
  db.score_entries[scoreIndex] = updatedScore;

  // recalculate the children.grand_total as a sum of all session scores for that child
  const child_id = originalScore.child_id;
  const childIndex = db.children.findIndex(c => c.id === child_id);
  if (childIndex !== -1) {
    const childScores = db.score_entries.filter(se => se.child_id === child_id);
    const newTotal = childScores.reduce((acc, score) => acc + score.session_score, 0);
    db.children[childIndex].grand_total = newTotal;

    // Check consecutive weeks count and update prerequisites if attendance changed
    const childPrereqIndex = db.prerequisites.findIndex(p => p.child_id === child_id);
    if (childPrereqIndex !== -1 && !db.children[childIndex].gateway_cleared) {
      // Find historical presence for this child to determine consecutive attendance
      const allHistoricScores = db.score_entries
        .filter(se => se.child_id === child_id && se.is_present)
        .length;
      db.prerequisites[childPrereqIndex].consecutive_fridays_count = Math.min(3, allHistoricScores);
    }
  }

  saveDatabase(db);
  
  res.json({
    score_entry: updatedScore,
    grand_total: childIndex !== -1 ? db.children[childIndex].grand_total : 0,
    eligible_for_promotion: childIndex !== -1 ? isEligibleForPromotion(db.children[childIndex].grand_total, db.children[childIndex].current_rank) : false,
    child_name: childIndex !== -1 ? db.children[childIndex].full_name : 'Astronaute',
    next_rank: childIndex !== -1 ? getNextRank(db.children[childIndex].current_rank)?.name : ''
  });
});

// Mark all present bulk helper
app.post('/api/sessions/:sessionId/mark-all-present', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user) return res.status(401).json({ error: 'Non authentifié.' });
  if (isPaused() && (user.role === 'pilote' || user.role === 'copilote')) {
    return res.status(403).json({ error: 'Application en pause — aucune saisie possible actuellement.' });
  }

  const session = db.friday_sessions.find(s => s.id === req.params.sessionId);
  if (!session) return res.status(404).json({ error: 'Session non trouvée.' });

  if (!checkPiloteScope(user, null, session.class, session.group_color)) {
    return res.status(403).json({ error: 'Accès non autorisé.' });
  }

  // Update present and recalculate all score entries for this session
  db.score_entries.forEach((se, idx) => {
    if (se.session_id === session.id) {
      db.score_entries[idx].is_present = true;
      db.score_entries[idx].session_score = computeSessionScore(db.score_entries[idx]);

      // update child total
      const childIndex = db.children.findIndex(c => c.id === se.child_id);
      if (childIndex !== -1) {
        const childScores = db.score_entries.filter(cse => cse.child_id === se.child_id);
        const newTotal = childScores.reduce((acc, score) => acc + score.session_score, 0);
        db.children[childIndex].grand_total = newTotal;
      }
    }
  });

  saveDatabase(db);
  res.json({ success: true });
});


// ─────────────────────────────────────────────────────────────────────
// WEEKLY REPORTS FLOW (Pilote Submits, Leader Reads)
// ─────────────────────────────────────────────────────────────────────
app.get('/api/reports', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user) return res.status(401).json({ error: 'Non authentifié.' });

  let results = db.weekly_reports;

  // Scope reports to class and group if pilote or copilote
  if (user.role === 'pilote' || user.role === 'copilote') {
    results = results.filter(r => r.class === user.assigned_class && r.group_color === user.assigned_group);
  } else if (user.role === 'leader') {
    // leader only views finalized reports
    results = results.filter(r => !r.is_draft);
  }

  // Sort newest first
  results = [...results].sort((a,b) => {
    const dateA = a.submitted_at || new Date().toISOString();
    const dateB = b.submitted_at || new Date().toISOString();
    return dateB.localeCompare(dateA);
  });

  // Hydrate author details
  const hydrated = results.map(r => {
    const sender = db.profiles.find(u => u.id === r.submitted_by);
    const session = db.friday_sessions.find(s => s.id === r.session_id);
    return {
      ...r,
      submitted_by_name: sender ? sender.full_name : 'Pilote',
      session_date: session ? session.session_date : 'N/A'
    };
  });

  res.json(hydrated);
});

// Load the stats preview to simplify drafting the report
app.get('/api/reports/preview-stats', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user) return res.status(401).json({ error: 'Non authentifié.' });
  if (user.role !== 'pilote') return res.status(403).json({ error: 'Seul le Pilote en titre peut rédiger un rapport.' });

  // Get most recent friday session
  const piloteSessions = db.friday_sessions
    .filter(s => s.class === user.assigned_class && s.group_color === user.assigned_group)
    .sort((a,b) => b.session_date.localeCompare(a.session_date));

  if (piloteSessions.length === 0) {
    return res.status(404).json({ error: 'Aucun enregistrement de session disponible pour cette équipe.' });
  }

  const latestSession = piloteSessions[0];

  // Aggregate stats
  const totalRoster = db.children.filter(c => c.is_active && c.class === user.assigned_class && c.group_color === user.assigned_group).length;
  const sessionScores = db.score_entries.filter(se => se.session_id === latestSession.id);
  const totalPresent = sessionScores.filter(se => se.is_present).length;
  const avgSessionScore = sessionScores.length > 0
    ? Math.round(sessionScores.reduce((acc, se) => acc + se.session_score, 0) / sessionScores.length * 10) / 10
    : 0;

  // Best score
  let bestChildName = 'N/A';
  let bestScoreVal = 0;
  sessionScores.forEach(se => {
    if (se.session_score > bestScoreVal) {
      bestScoreVal = se.session_score;
      const child = db.children.find(c => c.id === se.child_id);
      if (child) bestChildName = child.full_name;
    }
  });

  // New gateway clearers and promotions this week
  const pastWeekDateStr = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  const newAstronauts = db.children
    .filter(c => c.class === user.assigned_class && c.group_color === user.assigned_group && c.gateway_cleared && c.joined_at >= pastWeekDateStr)
    .map(c => c.full_name);

  const weeklyPromotionsObj = db.rank_promotions
    .filter(p => {
      const child = db.children.find(c => c.id === p.child_id);
      return child && child.class === user.assigned_class && child.group_color === user.assigned_group && p.promoted_at >= pastWeekDateStr;
    });

  const promotionsList = weeklyPromotionsObj.map(p => {
    const child = db.children.find(c => c.id === p.child_id);
    return `${child ? child.full_name : 'Recrue'} (devenu ${p.new_rank})`;
  });

  // Verify if a draft already exists for this session
  const existingReport = db.weekly_reports.find(wr => wr.session_id === latestSession.id);

  res.json({
    session_id: latestSession.id,
    session_date: latestSession.session_date,
    class: user.assigned_class,
    group_color: user.assigned_group,
    total_children: totalRoster,
    total_present: totalPresent,
    avg_session_score: avgSessionScore,
    best_score_display: `${bestChildName} (${bestScoreVal} pts)`,
    new_astronauts: newAstronauts,
    promotions_list: promotionsList,
    draft: existingReport || null
  });
});

app.post('/api/reports', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user) return res.status(401).json({ error: 'Non authentifié.' });
  if (user.role !== 'pilote') return res.status(403).json({ error: 'Seul le Pilote peut créer et soumettre des rapports.' });

  const { session_id, qualitative_notes, disciplinary_notes, is_draft } = req.body;
  if (!session_id || !qualitative_notes || qualitative_notes.length < 10) {
    return res.status(400).json({ error: 'Notes sur la séance obligatoires (min. 10 caractères).' });
  }

  const session = db.friday_sessions.find(s => s.id === session_id);
  if (!session) return res.status(404).json({ error: 'Session non trouvée.' });

  // Calculate stats again
  const totalRoster = db.children.filter(c => c.is_active && c.class === user.assigned_class && c.group_color === user.assigned_group).length;
  const sessionScores = db.score_entries.filter(se => se.session_id === session_id);
  const totalPresent = sessionScores.filter(se => se.is_present).length;
  const avgSessionScore = sessionScores.length > 0
    ? sessionScores.reduce((acc, se) => acc + se.session_score, 0) / sessionScores.length
    : 0;

  // Insert or update report
  const existingIndex = db.weekly_reports.findIndex(r => r.session_id === session_id);
  
  const reportData: WeeklyReport = {
    id: existingIndex !== -1 ? db.weekly_reports[existingIndex].id : 'report-' + Math.random().toString(36).substr(2, 9),
    session_id,
    class: user.assigned_class!,
    group_color: user.assigned_group!,
    submitted_by: user.id,
    total_children: totalRoster,
    total_present: totalPresent,
    avg_session_score: avgSessionScore,
    qualitative_notes,
    disciplinary_notes: disciplinary_notes || null,
    submitted_at: new Date().toISOString(),
    is_draft: is_draft !== undefined ? is_draft : true
  };

  if (existingIndex !== -1) {
    // If it was already finalized, do not allow changes
    if (!db.weekly_reports[existingIndex].is_draft) {
      return res.status(400).json({ error: 'Ce rapport a déjà été soumis de manière définitive au Responsable.' });
    }
    db.weekly_reports[existingIndex] = reportData;
  } else {
    db.weekly_reports.push(reportData);
  }

  saveDatabase(db);
  res.json(reportData);
});


// ─────────────────────────────────────────────────────────────────────
// GLOBAL LEADER STATS & ANALYTICS
// ─────────────────────────────────────────────────────────────────────
app.get('/api/analytics/global', (req, res) => {
  const user = getUserFromHeader(req);
  if (!user || user.role !== 'leader') return res.status(403).json({ error: 'Accès refusé.' });

  const totalChildren = db.children.filter(c => c.is_active).length;
  const clearedAstronautes = db.children.filter(c => c.is_active && c.gateway_cleared).length;
  const pendingGateway = db.children.filter(c => c.is_active && !c.gateway_cleared).length;
  
  const totalSessions = db.friday_sessions.length;

  // Attendence Rate
  const activeScores = db.score_entries;
  const presentsCount = activeScores.filter(s => s.is_present).length;
  const presenceRate = activeScores.length > 0
    ? Math.round((presentsCount / activeScores.length) * 100)
    : 100;

  // Last Session Date
  let lastSessionDate = 'Aucune';
  if (db.friday_sessions.length > 0) {
    const dates = db.friday_sessions.map(s => s.session_date).sort();
    lastSessionDate = dates[dates.length - 1];
  }

  // Calculate 16-cell statistics matrix
  const classes: ('Pionniers' | 'Explorateurs' | 'Aventuriers' | 'Aigles')[] = ['Pionniers', 'Explorateurs', 'Aventuriers', 'Aigles'];
  const groups: ('Jaune' | 'Bleu' | 'Vert' | 'Rouge')[] = ['Jaune', 'Bleu', 'Vert', 'Rouge'];
  const matrix: any[] = [];

  classes.forEach(c => {
    groups.forEach(g => {
      // Find assigned members
      const assignedPilote = db.profiles.find(p => p.role === 'pilote' && p.assigned_class === c && p.assigned_group === g && p.is_active);
      const assignedCopilote = db.profiles.find(p => p.role === 'copilote' && p.assigned_class === c && p.assigned_group === g && p.is_active);

      const cellEnrolled = db.children.filter(child => child.is_active && child.class === c && child.group_color === g);
      const cellScores = db.score_entries.filter(se => {
        const session = db.friday_sessions.find(fs => fs.id === se.session_id);
        return session && session.class === c && session.group_color === g;
      });

      const presents = cellScores.filter(se => se.is_present).length;
      const attRate = cellScores.length > 0
        ? Math.round((presents / cellScores.length) * 100)
        : 0;

      const avgScore = cellScores.length > 0
        ? Math.round(cellScores.reduce((acc, se) => acc + se.session_score, 0) / cellScores.length)
        : 0;

      // Top 5 performers in this cell
      const topPerformers = [...cellEnrolled]
        .sort((a,b) => b.grand_total - a.grand_total)
        .slice(0, 5)
        .map(performer => ({
          name: performer.full_name,
          rank: performer.current_rank,
          grand_total: performer.grand_total
        }));

      matrix.push({
        class: c,
        group: g,
        pilote_name: assignedPilote ? assignedPilote.full_name : null,
        copilote_name: assignedCopilote ? assignedCopilote.full_name : null,
        children_count: cellEnrolled.length,
        attendance_rate: attRate,
        average_score: avgScore,
        top_performers: topPerformers
      });
    });
  });

  res.json({
    stats: {
      total_children: totalChildren,
      cleared_astronautes: clearedAstronautes,
      pending_gateway: pendingGateway,
      total_sessions: totalSessions,
      presence_rate: presenceRate,
      last_session_date: lastSessionDate
    },
    matrix
  });
});


// ─────────────────────────────────────────────────────────────────────
// VITE OR STATIC MIDDLEWARE AND SERVER INITIALIZATION
// ─────────────────────────────────────────────────────────────────────

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production static router
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Rapport Astronautes Server] Running at http://localhost:${PORT}`);
  });
}

startServer();
