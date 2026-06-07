/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Rank, ScoreEntry } from './types.js';

export const RANKS: readonly Rank[] = [
  { id: 1,  name: 'Astronaute 3e Classe', threshold: 400,   scripture: 'Jean 3:16 — "Car Dieu a tant aimé le monde qu\'il a donné son Fils unique, afin de quiconque croit en lui ne périsse point, mais qu\'il ait la vie éternelle."' },
  { id: 2,  name: 'Astronaute 2e Classe', threshold: 800,   scripture: '2 Timothée 2:15 — "Efforce-toi de te présenter devant Dieu comme un homme éprouvé, un ouvrier qui n\'a point à rougir, qui dispense droitement la parole de la vérité."' },
  { id: 3,  name: 'Astronaute 1e Classe', threshold: 1200,  scripture: 'Josué 1:9 — "Ne t\'ai-je pas donné cet ordre: Fortifie-toi et prends courage? Ne t\'effraie point et ne t\'épouvante point, car l\'Éternel, ton Dieu, est avec toi dans tout ce que tu entreprendras."' },
  { id: 4,  name: 'Astronaute',           threshold: 1700,  scripture: 'Psaume 119:105 — "Ta parole est une lampe à mes pieds, et une lumière sur mon sentier."' },
  { id: 5,  name: 'Pilote de Navette',    threshold: 2200,  scripture: 'Matthieu 28:19 — "Allez, faites de toutes les nations des disciples, les baptisant au nom du Père, du Fils et du Saint-Esprit."' },
  { id: 6,  name: 'Navigateur Stellaire', threshold: 2800,  scripture: 'Colossiens 3:23 — "Tout ce que vous faites, faites-le de bon cœur, comme pour le Seigneur et non pour des hommes."' },
  { id: 7,  name: 'Officier de Pont',     threshold: 3500,  scripture: 'Éphésiens 6:1 — "Enfants, obéissez à vos parents, selon le Seigneur, car cela est juste."' },
  { id: 8,  name: 'Lieutenant de Mission',threshold: 4300,  scripture: 'Galates 5:22-23 — "Mais le fruit de l\'Esprit, c\'est l\'amour, la joie, la paix, la patience, la bonté, la bénignité, la fidélité, la douceur, la tempérance."' },
  { id: 9,  name: 'Commandant de Vol',    threshold: 5200,  scripture: 'Proverbes 3:5 — "Confie-toi en l\'Éternel de tout ton cœur, et ne t\'appuie pas sur ton intelligence."' },
  { id: 10, name: 'Capitaine de Flotte',  threshold: 6200,  scripture: '1 Timothée 4:12 — "Que personne ne méprise ta jeunesse; mais sois un modèle pour les croyants, en parole, en conduite, en charité, en foi, en pureté."' },
  { id: 11, name: 'Commodore de Mission', threshold: 7300,  scripture: 'Romains 8:37 — "Mais dans toutes ces choses nous sommes plus que vainqueurs par celui qui nous a aimés."' },
  { id: 12, name: 'Contre-Amiral Spatial',threshold: 8400,  scripture: 'Psaume 23:1 — "L\'Éternel est mon berger: je ne manquerai de rien."' },
  { id: 13, name: 'Vice-Amiral Céleste',  threshold: 9200,  scripture: 'Jean 14:6 — "Jésus lui dit: Je suis le chemin, la vérité, et la vie. Nul ne vient au Père que par moi."' },
  { id: 14, name: 'Amiral de la Flotte',  threshold: 9900,  scripture: 'Philippiens 4:13 — "Je puis tout par celui qui me fortifie."' },
  { id: 15, name: 'Commandant d\'Orbite',  threshold: 10500, scripture: 'Hébreux 11:1 — "Or la foi est une ferme assurance des choses qu\'on espère, une démonstration de celles qu\'on ne voit pas."' },
  { id: 16, name: 'Directeur de Station',  threshold: 11000, scripture: 'Jacques 1:22 — "Mettez en pratique la parole, et ne vous bornez pas à l\'écouter, en vous trompant vous-mêmes par de faux raisonnements."' },
  { id: 17, name: 'Commissaire Stellaire', threshold: 11500, scripture: 'Éphésiens 2:8 — "Car c\'est par la grâce que vous êtes sauvés, par le moyen de la foi. Et cela ne vient pas de vous, c\'est le don de Dieu."' },
  { id: 18, name: 'Coupe de Timothée',    threshold: 12000, scripture: '2 Timothée 4:7 — "J\'ai combattu le bon combat, j\'ai achevé la course, j\'ai gardé la foi."' },
] as const;

export const SCORING_METRICS = [
  { key: 'is_present',    label: 'Présent',        points: 30 },
  { key: 'is_punctual',   label: 'Ponctuel',        points: 40 },
  { key: 'brought_bible', label: 'Bible apportée',  points: 50 },
  { key: 'recited_verse', label: 'Verset récité',   points: 40 },
  { key: 'wore_scarf',    label: 'Foulard porté',   points: 20 },
  { key: 'is_clean',      label: 'Propreté',        points: 30 },
  { key: 'good_conduct',  label: 'Bonne conduite',  points: 40 },
] as const;

export const VISITOR_POINTS = 25;   // per visitor, no cap
export const MAX_BASE_SCORE  = 250; // sum of all 7 boolean metrics

export function computeSessionScore(entry: Partial<ScoreEntry>): number {
  return (entry.is_present    ? 30 : 0)
       + (entry.is_punctual   ? 40 : 0)
       + (entry.brought_bible ? 50 : 0)
       + (entry.recited_verse ? 40 : 0)
       + (entry.wore_scarf    ? 20 : 0)
       + (entry.is_clean      ? 30 : 0)
       + (entry.good_conduct  ? 40 : 0)
       + ((entry.visitor_count ?? 0) * 25);
}
