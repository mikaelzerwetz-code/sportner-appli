import {
  Activity,
  Basketball,
  Dumbbell,
  Football,
  Footprints,
  HandFist,
  TennisBall,
  type LucideIcon,
} from '@/components/icons';

type LucideProps = Parameters<LucideIcon>[0];

/** Icône Lucide de chaque discipline (visuel de secours des cartes de session). */
const SPORT_ICONS: Partial<Record<string, LucideIcon>> = {
  Padel: TennisBall,
  Tennis: TennisBall,
  Football,
  Running: Footprints,
  Basketball,
  Fitness: Dumbbell,
  Boxe: HandFist,
};

export function getSportIcon(sport: string): LucideIcon {
  return SPORT_ICONS[sport] ?? Activity;
}

/** Icône du sport, à rendre directement en JSX (`<SportIcon sport="Padel" … />`). */
export function SportIcon({ sport, ...props }: LucideProps & { sport: string }) {
  const Icon = SPORT_ICONS[sport] ?? Activity;
  return <Icon {...props} />;
}
