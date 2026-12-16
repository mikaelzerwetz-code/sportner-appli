import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Compass, Dumbbell, House, MapIcon, UserRound } from '@/components/icons';
import { TAB_BAR_CONTENT_HEIGHT, TabBarButton } from '@/components/navigation/TabBarButton';
import { brand } from '@/constants/brand';

/**
 * Barre de navigation principale : Accueil · Découvrir · Carte · Coachs · Profil.
 *
 * Les routes `clubs` et `messages` restent dans le projet (code conservé, à
 * replacer plus tard dans l'app) mais sont masquées de la barre (`href: null`).
 */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: brand.surface,
          borderTopWidth: 1,
          borderTopColor: brand.border,
          // Hauteur fixe + marge Safe Area (barre d'accueil iPhone, navigation gestuelle Android).
          height: TAB_BAR_CONTENT_HEIGHT + insets.bottom,
          paddingTop: 0,
          paddingBottom: insets.bottom,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarButton: (props) => <TabBarButton {...props} label="Accueil" Icon={House} />,
        }}
      />
      <Tabs.Screen
        name="decouvrir"
        options={{
          title: 'Découvrir',
          tabBarButton: (props) => <TabBarButton {...props} label="Découvrir" Icon={Compass} />,
        }}
      />
      <Tabs.Screen
        name="carte"
        options={{
          title: 'Carte',
          tabBarButton: (props) => (
            <TabBarButton {...props} label="Carte" Icon={MapIcon} variant="center" />
          ),
        }}
      />
      <Tabs.Screen
        name="coachs"
        options={{
          title: 'Coachs',
          tabBarButton: (props) => <TabBarButton {...props} label="Coachs" Icon={Dumbbell} />,
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          tabBarButton: (props) => <TabBarButton {...props} label="Profil" Icon={UserRound} />,
        }}
      />

      {/* Conservés mais hors de la barre de navigation. */}
      <Tabs.Screen name="clubs" options={{ href: null }} />
      <Tabs.Screen name="messages" options={{ href: null }} />
    </Tabs>
  );
}
