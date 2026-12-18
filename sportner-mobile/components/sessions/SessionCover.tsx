import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { SportIcon } from '@/components/sessions/sportIcons';
import { brand } from '@/constants/brand';
import { ICON_STROKE_WIDTH } from '@/constants/icons';
import { getSessionPhoto } from '@/lib/sportPhotos';
import type { Session } from '@/types/session';

type SessionCoverProps = {
  session: Session;
  height?: number;
  /** Éléments posés sur le visuel (badges, bouton favori). */
  children?: ReactNode;
};

/**
 * Visuel horizontal de la carte : photo de la session, du lieu ou du sport
 * (voir lib/sportPhotos.ts). Sans photo, visuel de secours sombre avec
 * l'icône Lucide du sport en vert Sportner.
 */
export function SessionCover({ session, height = 120, children }: SessionCoverProps) {
  const photo = getSessionPhoto(session);

  return (
    <View style={[styles.cover, { height }]}>
      {photo ? (
        <>
          <Image
            source={photo}
            style={styles.photo}
            resizeMode="cover"
            testID="session-cover-photo"
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.25)', 'transparent', 'rgba(0,0,0,0.3)']}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
        </>
      ) : (
        <View style={StyleSheet.absoluteFill} testID="session-cover-fallback">
          <LinearGradient
            colors={['#1F1F1D', brand.black]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.glow, { width: height * 1.5, height: height * 1.5 }]} />
          <View style={styles.bigIcon} pointerEvents="none">
            <SportIcon
              sport={session.sport}
              size={height * 0.85}
              strokeWidth={ICON_STROKE_WIDTH}
              color={brand.accent}
              opacity={0.9}
            />
          </View>
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    width: '100%',
    backgroundColor: brand.black,
    overflow: 'hidden',
  },
  // Largeur et hauteur explicites : sans elles, une image locale (require)
  // garde sa taille d'origine en pixels au lieu de remplir le bandeau.
  photo: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  glow: {
    position: 'absolute',
    right: '-18%',
    top: '-30%',
    borderRadius: 999,
    backgroundColor: 'rgba(140, 255, 0, 0.08)',
  },
  bigIcon: {
    position: 'absolute',
    right: 18,
    bottom: -12,
    transform: [{ rotate: '-12deg' }],
  },
});
