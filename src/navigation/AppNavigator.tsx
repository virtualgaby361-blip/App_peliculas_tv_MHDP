import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Text,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, borderRadius } from '../theme';
import { IS_TV } from '../utils/dimensions';
import { usePlayer } from '../context/PlayerContext';
import {
  HomeScreen,
  SearchScreen,
  LiveTVScreen,
  FavoritesScreen,
  SettingsScreen,
} from '../screens';

const Tab = createBottomTabNavigator();

const TV_TABS = [
  { key: 'Home', label: 'Inicio', icon: 'home' },
  { key: 'LiveTV', label: 'TV Vivo', icon: 'tv' },
  { key: 'Search', label: 'Buscar', icon: 'search' },
  { key: 'Favorites', label: 'Favoritos', icon: 'heart' },
  { key: 'Settings', label: 'Config', icon: 'settings' },
];

// TV Navigation: top bar that's always accessible with D-pad up
function TVLayout() {
  const [currentTab, setCurrentTab] = useState('Home');
  const { player } = usePlayer();

  // Restore tab when player closes
  useEffect(() => {
    if (!player.isVisible && player.returnTab) {
      setCurrentTab(player.returnTab);
    }
  }, [player.isVisible]);

  const renderScreen = () => {
    switch (currentTab) {
      case 'Home': return <HomeScreen />;
      case 'LiveTV': return <LiveTVScreen />;
      case 'Search': return <SearchScreen />;
      case 'Favorites': return <FavoritesScreen />;
      case 'Settings': return <SettingsScreen />;
      default: return <HomeScreen />;
    }
  };

  return (
    <View style={tvStyles.container}>
      {/* Top navigation bar - first focusable row */}
      <View style={tvStyles.topNav}>
        {TV_TABS.map((tab) => {
          const isActive = currentTab === tab.key;
          return (
            <TVNavItem
              key={tab.key}
              label={tab.label}
              icon={tab.icon}
              isActive={isActive}
              onPress={() => setCurrentTab(tab.key)}
            />
          );
        })}
      </View>
      {/* Content */}
      <View style={tvStyles.content}>
        {renderScreen()}
      </View>
    </View>
  );
}

function TVNavItem({ label, icon, isActive, onPress }: {
  label: string;
  icon: string;
  isActive: boolean;
  onPress: () => void;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      style={[
        tvStyles.navItem,
        isActive && tvStyles.navItemActive,
        focused && tvStyles.navItemFocused,
      ]}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <Ionicons
        name={icon as any}
        size={18}
        color={isActive || focused ? '#ffffff' : 'rgba(255,255,255,0.5)'}
      />
      <Text style={[
        tvStyles.navLabel,
        (isActive || focused) && tvStyles.navLabelActive,
      ]}>
        {label}
      </Text>
    </Pressable>
  );
}

// Mobile uses normal bottom tabs
function MobileLayout() {
  const { player } = usePlayer();
  const navigationRef = React.useRef<any>(null);

  // Restore tab when player closes
  useEffect(() => {
    if (!player.isVisible && player.returnTab && navigationRef.current) {
      try {
        navigationRef.current.navigate(player.returnTab);
      } catch (e) {}
    }
  }, [player.isVisible]);

  return (
    <NavigationContainer ref={navigationRef}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          animation: 'none',
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            height: 64,
            paddingBottom: 10,
            paddingTop: 8,
            paddingHorizontal: 8,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
          tabBarIcon: ({ focused, color }) => {
            let iconName: keyof typeof Ionicons.glyphMap = 'home';
            switch (route.name) {
              case 'Home': iconName = focused ? 'home' : 'home-outline'; break;
              case 'LiveTV': iconName = focused ? 'tv' : 'tv-outline'; break;
              case 'Search': iconName = focused ? 'search' : 'search-outline'; break;
              case 'Favorites': iconName = focused ? 'heart' : 'heart-outline'; break;
              case 'Settings': iconName = focused ? 'settings' : 'settings-outline'; break;
            }
            return <Ionicons name={iconName} size={22} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Inicio' }} />
        <Tab.Screen name="LiveTV" component={LiveTVScreen} options={{ tabBarLabel: 'TV Vivo' }} />
        <Tab.Screen name="Search" component={SearchScreen} options={{ tabBarLabel: 'Buscar' }} />
        <Tab.Screen name="Favorites" component={FavoritesScreen} options={{ tabBarLabel: 'Favoritos' }} />
        <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarLabel: 'Config' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export function AppNavigator() {
  if (IS_TV) {
    return <TVLayout />;
  }
  return <MobileLayout />;
}

const tvStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topNav: {
    flexDirection: 'row',
    backgroundColor: 'rgba(20, 26, 42, 0.95)',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    alignItems: 'center',
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  navItemActive: {
    backgroundColor: colors.primary,
  },
  navItemFocused: {
    backgroundColor: 'rgba(229, 9, 20, 0.7)',
    borderWidth: 1,
    borderColor: '#ffffff',
  },
  navLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  navLabelActive: {
    color: '#ffffff',
  },
  content: {
    flex: 1,
  },
});
