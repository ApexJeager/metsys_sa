/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'developer' | 'leader' | 'pilote' | 'copilote';
export type ChildClass = 'Pionniers' | 'Explorateurs' | 'Aventuriers' | 'Aigles';
export type GroupColor = 'Jaune' | 'Bleu' | 'Vert' | 'Rouge';

export interface Profile {
  id: string;
  full_name: string;
  email: string; // added to match standard user profile fields
  role: UserRole;
  assigned_class: ChildClass | null;
  assigned_group: GroupColor | null;
  is_active: boolean;
  created_at: string;
}

export interface Child {
  id: string;
  full_name: string;
  class: ChildClass;
  group_color: GroupColor;
  is_active: boolean;
  gateway_cleared: boolean;
  current_rank: string;
  grand_total: number;
  joined_at: string;
  created_by: string;
  eligible_for_promotion?: boolean; // derived client-side from rank engine
}

export interface Prerequisites {
  id: string;
  child_id: string;
  consecutive_fridays_count: number;
  motto_recited: boolean;
  timothy_verse: boolean;
  new_testament_books: boolean;
  gateway_unlocked_at: string | null;
}

export interface FridaySession {
  id: string;
  session_date: string;
  class: ChildClass;
  group_color: GroupColor;
  conducted_by: string;
  created_at: string;
}

export interface ScoreEntry {
  id: string;
  session_id: string;
  child_id: string;
  is_present: boolean;
  is_punctual: boolean;
  brought_bible: boolean;
  recited_verse: boolean;
  wore_scarf: boolean;
  is_clean: boolean;
  good_conduct: boolean;
  visitor_count: number;
  session_score: number;
  created_at: string;
}

export interface RankPromotion {
  id: string;
  child_id: string;
  previous_rank: string;
  new_rank: string;
  promoted_at: string;
  verified_by: string;
  notes: string | null;
}

export interface WeeklyReport {
  id: string;
  session_id: string | null;
  class: ChildClass;
  group_color: GroupColor;
  submitted_by: string;
  total_children: number;
  total_present: number;
  avg_session_score: number;
  qualitative_notes: string;
  disciplinary_notes: string | null;
  submitted_at: string;
  is_draft: boolean;
}

export interface SystemSetting {
  key: string;
  value: string;
  updated_by: string;
  updated_at: string;
}

export interface Rank {
  id: number;
  name: string;
  threshold: number;
  scripture: string;
}

export interface RankProgress {
  currentThreshold: number;
  nextThreshold: number;
  pointsEarned: number;
  pointsNeeded: number;
  percentage: number;
}
