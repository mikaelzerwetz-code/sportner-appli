import type { Session, SessionMember } from '@/types/session';

/**
 * Sessions de démonstration. Les dates sont générées à partir de `now`
 * (aujourd'hui, demain, ce week-end…) pour rester pertinentes quel que soit
 * le jour d'ouverture de l'app.
 *
 * Les sessions du jour sont décalées plus tard si leur heure est déjà passée.
 *
 * Cas couverts : gratuite (running, basket), payante (les autres), complète
 * (tennis, avec liste d'attente), presque complète (padel : 1 place, five :
 * 2 places), tous niveaux (running, fitness), récurrente (running, boxe),
 * lieu libre (running, basket), terrain déjà réservé (fitness, padel,
 * tennis, boxe), fournisseur fictif (five, « Partenaire démo », non réservé).
 *
 * Aucune photo de session pour l'instant : `coverPhoto` et `venue.photo`
 * seront renseignés avec de vraies photos libres de droits.
 */

const MEMBERS = {
  lucas: { id: 'lucas', firstName: 'Lucas', avatar: require('@/assets/images/lucas.jpg') },
  sarah: { id: 'sarah', firstName: 'Sarah', avatar: require('@/assets/images/sarah.jpg') },
  tom: { id: 'tom', firstName: 'Tom', avatar: require('@/assets/images/tom.jpg') },
  mehdi: { id: 'mehdi', firstName: 'Mehdi' },
  clara: { id: 'clara', firstName: 'Clara' },
  yanis: { id: 'yanis', firstName: 'Yanis' },
  ines: { id: 'ines', firstName: 'Inès' },
  thomas: { id: 'thomas', firstName: 'Thomas' },
  nora: { id: 'nora', firstName: 'Nora' },
  hugo: { id: 'hugo', firstName: 'Hugo' },
  lea: { id: 'lea', firstName: 'Léa' },
  karim: { id: 'karim', firstName: 'Karim' },
  julie: { id: 'julie', firstName: 'Julie' },
  sami: { id: 'sami', firstName: 'Sami' },
} satisfies Record<string, SessionMember>;

/** Date ISO à `dayOffset` jours de `now`, à l'heure indiquée (heure locale). */
function at(now: Date, dayOffset: number, hours: number, minutes = 0): string {
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + dayOffset,
    hours,
    minutes,
  ).toISOString();
}

/**
 * Session du jour : heure fixe si elle est encore à venir (au moins 1 h),
 * sinon décalée plus tard dans la soirée (créneaux de 30 min, `rank` pour
 * ne pas tout mettre à la même heure, au plus tard 23:30) afin que
 * « Aujourd’hui » reste testable quelle que soit l'heure d'ouverture.
 */
function todayAt(now: Date, hours: number, minutes: number, rank: number): string {
  const fixed = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
  const halfHour = 30 * 60 * 1000;
  const earliest = Math.ceil((now.getTime() + 60 * 60 * 1000) / halfHour) * halfHour;
  if (fixed.getTime() >= earliest) return fixed.toISOString();
  const latest = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 30).getTime();
  return new Date(Math.min(earliest + rank * halfHour, latest)).toISOString();
}

/** Nombre de jours jusqu'au prochain `weekday` (0 = dimanche), au moins 1. */
function daysUntil(now: Date, weekday: number): number {
  return (weekday - now.getDay() + 7) % 7 || 7;
}

export function buildDemoSessions(now: Date = new Date()): Session[] {
  const saturday = daysUntil(now, 6);
  const sunday = daysUntil(now, 0);

  return [
    {
      id: 'five-marseille-8e',
      sport: 'Football',
      title: 'Five du soir',
      description: 'Five à 10 sur terrain synthétique. Rythme soutenu, bonne ambiance.',
      startsAt: todayAt(now, 20, 0, 2),
      durationMinutes: 60,
      venue: {
        id: 'le-five-marseille',
        name: 'Le Five Marseille',
        address: 'Boulevard Rabatau',
        city: 'Marseille 8e',
        coords: { latitude: 43.2717, longitude: 5.4004 },
      },
      level: { min: 5, max: 7 },
      practiceIntent: 'regular',
      capacity: 10,
      organizer: MEMBERS.mehdi,
      participants: [
        MEMBERS.mehdi,
        MEMBERS.lucas,
        MEMBERS.tom,
        MEMBERS.yanis,
        MEMBERS.thomas,
        MEMBERS.hugo,
        MEMBERS.karim,
        MEMBERS.sami,
      ],
      waitlist: [],
      pricePerPlayer: { amountCents: 800, currency: 'EUR' },
      recurrence: null,
      booking: { mode: 'provider', providerId: 'demo-partner', status: 'not_booked' },
      status: 'scheduled',
    },
    {
      id: 'fitness-cross-training',
      sport: 'Fitness',
      title: 'Cross-training collectif',
      description: 'Circuit cardio et renforcement, adapté à tous les niveaux.',
      startsAt: todayAt(now, 18, 30, 0),
      durationMinutes: 45,
      venue: {
        id: 'studio-endorphine',
        name: 'Studio Endorphine',
        city: 'Marseille 6e',
        coords: { latitude: 43.288, longitude: 5.383 },
      },
      level: 'all',
      practiceIntent: 'leisure',
      capacity: 12,
      organizer: MEMBERS.ines,
      participants: [
        MEMBERS.ines,
        MEMBERS.sarah,
        MEMBERS.clara,
        MEMBERS.nora,
        MEMBERS.lea,
        MEMBERS.julie,
      ],
      waitlist: [],
      pricePerPlayer: { amountCents: 600, currency: 'EUR' },
      recurrence: null,
      booking: { mode: 'already_booked', courtLabel: 'Salle 2' },
      status: 'scheduled',
    },
    {
      id: 'padel-bocage',
      sport: 'Padel',
      title: 'Padel compétitif',
      description: 'Match en 2 sets gagnants, niveau confirmé.',
      startsAt: todayAt(now, 19, 0, 1),
      durationMinutes: 90,
      venue: {
        id: 'padel-bocage',
        name: 'Padel Bocage',
        city: 'Marseille 8e',
        coords: { latitude: 43.282, longitude: 5.388 },
      },
      level: { min: 6, max: 8 },
      practiceIntent: 'competition',
      capacity: 4,
      organizer: MEMBERS.lucas,
      participants: [MEMBERS.lucas, MEMBERS.thomas, MEMBERS.clara],
      waitlist: [],
      pricePerPlayer: { amountCents: 900, currency: 'EUR' },
      recurrence: null,
      booking: { mode: 'already_booked', courtLabel: 'Terrain 3' },
      status: 'scheduled',
    },
    {
      id: 'running-borely',
      sport: 'Running',
      title: 'Sortie running 5 km',
      description: 'Boucle de 5 km au parc Borély, allure libre. On attend tout le monde.',
      startsAt: at(now, 1, 18, 30),
      durationMinutes: 45,
      venue: {
        id: 'parc-borely',
        name: 'Parc Borély',
        city: 'Marseille 8e',
        coords: { latitude: 43.26, longitude: 5.379 },
      },
      level: 'all',
      practiceIntent: 'leisure',
      capacity: 15,
      organizer: MEMBERS.sarah,
      participants: [MEMBERS.sarah, MEMBERS.nora, MEMBERS.hugo, MEMBERS.julie],
      waitlist: [],
      pricePerPlayer: { amountCents: 0, currency: 'EUR' },
      recurrence: { seriesId: 'running-borely-hebdo', frequency: 'weekly' },
      booking: { mode: 'free_venue' },
      status: 'scheduled',
    },
    {
      id: 'tennis-prado',
      sport: 'Tennis',
      title: 'Tennis — double mixte',
      description: 'Double mixte sur terre battue. Session complète, liste d’attente ouverte.',
      startsAt: at(now, 1, 10),
      durationMinutes: 90,
      venue: {
        id: 'tennis-club-prado',
        name: 'Tennis Club Prado',
        city: 'Marseille 8e',
        coords: { latitude: 43.266, longitude: 5.385 },
      },
      level: { min: 6, max: 9 },
      practiceIntent: 'regular',
      capacity: 4,
      organizer: MEMBERS.clara,
      participants: [MEMBERS.clara, MEMBERS.thomas, MEMBERS.lea, MEMBERS.hugo],
      waitlist: [MEMBERS.yanis, MEMBERS.sami],
      pricePerPlayer: { amountCents: 750, currency: 'EUR' },
      recurrence: null,
      booking: { mode: 'already_booked', courtLabel: 'Court 2' },
      status: 'scheduled',
    },
    {
      id: 'basket-prado',
      sport: 'Basketball',
      title: 'Basket 3x3',
      description: 'Matchs en 3x3 sur le playground des plages du Prado.',
      startsAt: at(now, saturday, 11),
      durationMinutes: 90,
      venue: {
        id: 'playground-prado',
        name: 'Plages du Prado',
        city: 'Marseille 8e',
        coords: { latitude: 43.261, longitude: 5.373 },
      },
      level: { min: 4, max: 6 },
      practiceIntent: 'leisure',
      capacity: 6,
      organizer: MEMBERS.tom,
      participants: [MEMBERS.tom, MEMBERS.yanis, MEMBERS.karim, MEMBERS.sami],
      waitlist: [],
      pricePerPlayer: { amountCents: 0, currency: 'EUR' },
      recurrence: null,
      booking: { mode: 'free_venue' },
      status: 'scheduled',
    },
    {
      id: 'boxe-club',
      sport: 'Boxe',
      title: 'Boxe — sparring encadré',
      description: 'Sparring technique encadré par un coach. Protections obligatoires.',
      startsAt: at(now, sunday, 17),
      durationMinutes: 75,
      venue: {
        id: 'boxing-club-marseille',
        name: 'Boxing Club Marseille',
        city: 'Marseille 1er',
        coords: { latitude: 43.3, longitude: 5.395 },
      },
      level: { min: 3, max: 5 },
      practiceIntent: 'competition',
      capacity: 8,
      organizer: MEMBERS.yanis,
      participants: [MEMBERS.yanis, MEMBERS.karim, MEMBERS.mehdi, MEMBERS.sami, MEMBERS.tom],
      waitlist: [],
      pricePerPlayer: { amountCents: 1500, currency: 'EUR' },
      recurrence: { seriesId: 'boxe-sparring', frequency: 'biweekly' },
      booking: { mode: 'already_booked', courtLabel: 'Ring principal' },
      status: 'scheduled',
    },
  ];
}
