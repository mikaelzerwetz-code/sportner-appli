# Sportner — conventions du projet

L'application mobile est dans `sportner-mobile/` (Expo SDK 58, Expo Router, TypeScript strict).

## Icônes : Lucide React Native obligatoire

- Toute icône d'interface utilise **`lucide-react-native`** (catalogue : https://lucide.dev/icons/).
  Ne jamais utiliser d'emoji ni de caractère (`×`, `›`, `★`, `✓`, `→`, `🔍`, `📍`…) comme icône.
- Les emojis restent permis dans les **contenus éditoriaux** (ex. « Bonjour Mikael 👋 »).
- Tailles, épaisseur et couleurs viennent de `sportner-mobile/constants/icons.ts` :
  - `ICON_STROKE_WIDTH` (2) sur toutes les icônes ;
  - `iconSize` : `xs` 14 (dans le texte), `sm` 18, `md` 20 (fermeture, en-têtes),
    `lg` 24 (navigation, actions), `xl` 28 (bouton central Carte) ;
  - `iconColor` : `default` (noir, état actif), `muted` (gris foncé, inactif),
    `accent` (lien vert), `onAccent` (sur fond vert), `inverse` (sur photo).
- **Importer les icônes depuis `@/components/icons`**, jamais depuis `lucide-react-native`
  directement (règle ESLint `no-restricted-imports`) : le paquet principal embarque les
  ~1 700 icônes et double la taille de l'app. Pour une nouvelle icône, ajouter une ligne dans
  `sportner-mobile/components/icons.ts` (`lucide-react-native/icons/<nom-en-kebab-case>`).
- Exemple :
  ```tsx
  import { Search } from '@/components/icons';
  import { ICON_STROKE_WIDTH, iconColor, iconSize } from '@/constants/icons';

  <Search size={iconSize.sm} strokeWidth={ICON_STROKE_WIDTH} color={iconColor.muted} />;
  ```
- `Map` de Lucide est exportée sous le nom `MapIcon` (pour ne pas masquer le `Map` de JavaScript).
- Ne pas installer d'autre bibliothèque d'icônes. `react-native-svg` doit rester à la version
  prévue par Expo (`expo/bundledNativeModules.json`) pour fonctionner dans Expo Go.

## Identité visuelle

- Palette actuelle : `sportner-mobile/constants/brand.ts` (blanc, noir, vert `#8CFF00`).
  `constants/theme.ts` (bleu nuit) n'est plus utilisé que par d'anciens écrans : ne pas le modifier.

## Navigation

- Barre principale (`app/(tabs)/_layout.tsx`) : Accueil · Découvrir · Carte · Coachs · Profil,
  rendue par `components/navigation/TabBarButton.tsx`.
- Les routes `clubs` et `messages` sont conservées mais masquées (`href: null`).

## Avant de pousser

Depuis `sportner-mobile/` : `npm run check` (TypeScript, ESLint, Prettier, Jest).
Le hook pre-commit (Husky) et la CI GitHub lancent les mêmes vérifications. Le hook se désactive de
lui-même sans bash (GitHub Desktop sous Windows) : ne pas le rendre bloquant, la CI fait foi.

## Lancer l'app (Windows, Expo Go)

- Projet dans OneDrive : `sportner-mobile/metro.config.js` applique `metro/windowsCloudFilesFix.js`. Sous
  Windows, `readdir` présente les fichiers OneDrive (reparse points cloud) comme des liens symboliques et
  Metro plantait en `EINVAL: readlink` ; le correctif revérifie leur type avec `lstat`. Ne pas le retirer.
- Double-clic sur `Lancer Sportner.bat` (racine du dépôt) : il installe les dépendances seulement si
  `package-lock.json` a changé (`npm ci`), puis lance `npx expo start --tunnel ngrok` (installe
  `@expo/ngrok` en global au premier lancement, et définit `NODE_PATH` = `npm root -g` car Expo ne retrouve pas
  les modules globaux sous Windows). Le tunnel évite les blocages réseau (Wi-Fi, pare-feu) : le
  tunnel par défaut d'Expo exigerait un compte Expo connecté.
- Garder le fichier en ASCII et en fins de ligne CRLF (voir `.gitattributes`).
