import { Ionicons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';
import { Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { FluidPressable } from '@/components/LiquidUI';
import { Colors, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';
import { getStrings } from '@/i18n/translations';

const TAB_ICONS: Record<string, { active: keyof typeof Ionicons.glyphMap; idle: keyof typeof Ionicons.glyphMap }> = {
  index: { active: 'book', idle: 'book-outline' },
  borrowers: { active: 'people', idle: 'people-outline' },
  settings: { active: 'settings', idle: 'settings-outline' },
};

interface FloatingTabBarProps {
  state: {
    index: number;
    routes: { key: string; name: string }[];
  };
  descriptors: Record<string, { options: { title?: string; tabBarLabel?: unknown } }>;
}

function FloatingLiquidTabBar({ state, descriptors }: FloatingTabBarProps) {
  const router = useRouter();
  return (
    <View pointerEvents="box-none" style={styles.tabBarOuter}>
      <View style={styles.tabBarPill}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key] ?? { options: {} };
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : options.title ?? route.name;
          const focused = state.index === index;
          const iconPair = TAB_ICONS[route.name] ?? {
            active: 'ellipse',
            idle: 'ellipse-outline',
          };

          const onPress = () => {
            if (!focused) {
              const target =
                route.name === 'index'
                  ? '/(tabs)'
                  : route.name === 'borrowers'
                    ? '/(tabs)/borrowers'
                    : '/(tabs)/settings';
              router.replace(target);
            }
          };

          return (
            <FluidPressable
              key={route.key}
              onPress={onPress}
              scaleTo={0.94}
              containerStyle={styles.tabPressable}
              style={[styles.tabItem, focused && styles.tabItemActive]}>
              <Ionicons
                name={focused ? iconPair.active : iconPair.idle}
                size={19}
                color={focused ? Palette.primary : Colors.light.textSecondary}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.tabLabel,
                  { color: focused ? Palette.primary : Colors.light.textSecondary },
                  focused && styles.tabLabelActive,
                ]}>
                {label}
              </Text>
            </FluidPressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const colors = Colors.light;
  const { settings } = useKhata();
  const t = getStrings(settings.language);

  return (
    <Tabs
      tabBar={(props) => (
        <FloatingLiquidTabBar state={props.state} descriptors={props.descriptors} />
      )}
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.backgroundElement,
        },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}>
      <Tabs.Screen name="index" options={{ title: t.tabLedger }} />
      <Tabs.Screen name="borrowers" options={{ title: t.tabBorrowers }} />
      <Tabs.Screen name="settings" options={{ title: t.tabSettings }} />
    </Tabs>
  );
}

const webGlass =
  Platform.OS === 'web'
    ? ({
        backdropFilter: 'blur(22px)',
        WebkitBackdropFilter: 'blur(22px)',
      } as unknown as ViewStyle)
    : {};

const styles = StyleSheet.create({
  tabBarOuter: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 14,
    alignItems: 'center',
  },
  tabBarPill: {
    width: '100%',
    maxWidth: 420,
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(232, 226, 217, 0.95)',
    padding: 6,
    gap: 6,
    shadowColor: '#1C1917',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
    ...webGlass,
  },
  tabPressable: {
    flex: 1,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 22,
  },
  tabItemActive: {
    backgroundColor: '#FEE2E2',
  },
  tabLabel: { fontSize: 12, fontWeight: '600' },
  tabLabelActive: { fontWeight: '800' },
});
