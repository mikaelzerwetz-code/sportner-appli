import { Image, StyleSheet, Text, View } from 'react-native';

import { brand } from '@/constants/brand';
import type { SessionMember } from '@/types/session';

type AvatarStackProps = {
  members: SessionMember[];
  /** Nombre d'avatars affichés avant la pastille « +N ». */
  max?: number;
  size?: number;
};

/** Avatars superposés ; initiale du prénom quand il n'y a pas de photo. */
export function AvatarStack({ members, max = 4, size = 28 }: AvatarStackProps) {
  const visible = members.slice(0, max);
  const hidden = members.length - visible.length;
  const overlap = Math.round(size * 0.32);
  const circle = { width: size, height: size, borderRadius: size / 2 };

  return (
    <View style={styles.row}>
      {visible.map((member, index) => (
        <View
          key={member.id}
          style={[styles.ring, circle, index > 0 && { marginLeft: -overlap }]}
          accessibilityLabel={member.firstName}
        >
          {member.avatar ? (
            <Image source={member.avatar} style={styles.fill} />
          ) : (
            <View style={[styles.fill, styles.initial]}>
              <Text style={[styles.initialText, { fontSize: size * 0.4 }]}>
                {member.firstName.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>
      ))}
      {hidden > 0 ? (
        <View style={[styles.ring, circle, styles.more, { marginLeft: -overlap }]}>
          <Text style={[styles.moreText, { fontSize: size * 0.36 }]}>+{hidden}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ring: {
    borderWidth: 2,
    borderColor: brand.surface,
    overflow: 'hidden',
    backgroundColor: brand.surfaceMuted,
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  initial: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brand.border,
  },
  initialText: {
    color: brand.text,
    fontWeight: '800',
  },
  more: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brand.black,
  },
  moreText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
});
