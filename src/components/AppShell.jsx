import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive } from '../hooks/useResponsive';
import {
  colors,
  gradients,
  interactive,
  layout,
  radius,
  shadow,
  softForAccent,
  spacing,
  tintForAccent,
} from '../theme';
import { Avatar } from './UI';

const NAV = [
  { key: 'linhas', label: 'Linhas', icon: 'bus', route: '/', accent: colors.neon },
  { key: 'mapa', label: 'Mapa ao vivo', icon: 'map', route: '/mapa', accent: colors.cyan },
  { key: 'favoritos', label: 'Favoritos', icon: 'heart', route: '/favoritos', accent: colors.pink },
  { key: 'perfil', label: 'Perfil', icon: 'person', route: '/perfil', accent: colors.violet },
];

export function Logo({ light = false, compact = false }) {
  return (
    <View style={styles.logoRow}>
      <LinearGradient
        colors={gradients.brand}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.logoMark}
      >
        <Ionicons name="bus" size={22} color={colors.navy} />
      </LinearGradient>
      {!compact && (
        <View>
          <Text style={[styles.logoText, light && styles.logoTextLight]}>
            Buddy
            <Text style={styles.logoAccent}>Bus</Text>
          </Text>
          <Text style={[styles.logoSub, light && styles.logoSubLight]}>
            TRANSPORTE AO VIVO
          </Text>
        </View>
      )}
    </View>
  );
}

function NavItem({ item, active, onClick, compact = false }) {
  const [hovered, setHovered] = useState(false);
  const ativo = active === item.key;

  if (compact) {
    return (
      <Pressable
        onPress={onClick}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        style={styles.bottomItem}
      >
        <View
          style={[
            styles.bottomIconWrap,
            ativo && styles.bottomIconWrapActive,
            ativo && { backgroundColor: softForAccent(item.accent) },
            hovered && !ativo && styles.bottomIconWrapHover,
          ]}
        >
          <Ionicons
            name={ativo ? item.icon : `${item.icon}-outline`}
            size={20}
            color={ativo ? item.accent : colors.ink4}
          />
        </View>
        <Text
          style={[
            styles.bottomLabel,
            ativo && styles.bottomLabelActive,
            ativo && { color: item.accent },
          ]}
        >
          {item.label === 'Mapa ao vivo' ? 'Mapa' : item.label}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onClick}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={[
        styles.navItem,
        ativo && styles.navItemActive,
        ativo && {
          backgroundColor: softForAccent(item.accent),
          borderColor: tintForAccent(item.accent, '33'),
        },
        hovered && !ativo && styles.navItemHover,
      ]}
    >
      {ativo ? (
        <View
          style={[styles.navAccent, { backgroundColor: item.accent }]}
        />
      ) : null}
      <Ionicons
        name={ativo ? item.icon : `${item.icon}-outline`}
        size={18}
        color={ativo ? item.accent : 'rgba(255,255,255,0.55)'}
      />
      <Text style={[styles.navText, ativo && styles.navTextActive]}>
        {item.label}
      </Text>
      {item.key === 'mapa' ? (
        <View style={styles.liveTag}>
          <View style={styles.liveTagDot} />
          <Text style={styles.liveTagText}>LIVE</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function Sidebar({ active }) {
  const router = useRouter();
  const { usuario, sair } = useAuth();

  return (
    <LinearGradient colors={gradients.navy} style={styles.sidebar}>
      <View style={styles.sidebarTop}>
        <Pressable onPress={() => router.navigate('/')} style={interactive}>
          <Logo light />
        </Pressable>
      </View>

      <Text style={styles.navLabel}>NAVEGAÇÃO</Text>

      <View style={styles.navList}>
        {NAV.map((item) => (
          <NavItem
            key={item.key}
            item={item}
            active={active}
            onClick={() => router.navigate(item.route)}
          />
        ))}
      </View>

      <View style={styles.sidebarSpacer} />

      <View style={styles.statusCard}>
        <View style={styles.statusRow}>
          <View style={styles.statusPulse} />
          <Text style={styles.statusTitle}>Sistema online</Text>
        </View>
        <Text style={styles.statusText}>
          Monitoramento de GPS ativo em tempo real.
        </Text>
        <View style={styles.statusBars}>
          {[0.4, 0.7, 0.5, 0.9, 0.6, 1, 0.75].map((altura, indice) => (
            <View
              key={indice}
              style={[
                styles.statusBar,
                {
                  height: 22 * altura,
                  opacity: 0.5 + altura * 0.5,
                  backgroundColor: [
                    colors.neon,
                    colors.cyan,
                    colors.violet,
                    colors.amber,
                    colors.pink,
                    colors.lime,
                    colors.cyan,
                  ][indice],
                },
              ]}
            />
          ))}
        </View>
      </View>

      <View style={styles.userCard}>
        <Avatar nome={usuario?.nome} size={38} dark />
        <View style={styles.userInfo}>
          <Text numberOfLines={1} style={styles.userName}>
            {usuario?.nome || 'Passageiro'}
          </Text>
          <Text style={styles.userRole}>Passageiro</Text>
        </View>
        <Pressable
          onPress={() => sair()}
          style={styles.logoutButton}
          accessibilityLabel="Sair da conta"
        >
          <Ionicons name="log-out-outline" size={18} color="#FFFFFF" />
        </Pressable>
      </View>
    </LinearGradient>
  );
}

function MobileHeader({ tablet }) {
  const router = useRouter();
  const { usuario } = useAuth();

  return (
    <View
      style={[
        styles.mobileHeader,
        tablet && styles.mobileHeaderTablet,
      ]}
    >
      <Pressable onPress={() => router.navigate('/')} style={interactive}>
        <Logo compact />
      </Pressable>
      <View style={styles.mobileHeaderRight}>
        <Pressable
          onPress={() => router.push('/mapa')}
          style={styles.headerIconButton}
        >
          <Ionicons name="navigate-outline" size={18} color={colors.cyan} />
        </Pressable>
        <Pressable onPress={() => router.push('/perfil')}>
          <Avatar nome={usuario?.nome} size={36} />
        </Pressable>
      </View>
    </View>
  );
}

function BottomNav({ active }) {
  const router = useRouter();

  return (
    <View style={styles.bottomBar}>
      {NAV.map((item) => (
        <NavItem
          key={item.key}
          item={item}
          active={active}
          compact
          onClick={() => router.navigate(item.route)}
        />
      ))}
    </View>
  );
}

export default function AppShell({
  active,
  children,
  scroll = true,
  fullBleed = false,
  contentStyle,
}) {
  const { desktop, tablet } = useResponsive();

  return (
    <View
      style={[styles.root, { flexDirection: desktop ? 'row' : 'column' }]}
    >
      {desktop ? <Sidebar active={active} /> : <MobileHeader tablet={tablet} />}

      <View style={styles.main}>
        {scroll ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View
              style={[
                styles.page,
                desktop
                  ? styles.pageDesktop
                  : tablet
                    ? styles.pageTablet
                    : styles.pageMobile,
                fullBleed && styles.pageFull,
                contentStyle,
              ]}
            >
              {children}
            </View>
          </ScrollView>
        ) : (
          <View style={styles.fill}>{children}</View>
        )}
      </View>

      {!desktop ? <BottomNav active={active} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  main: {
    flex: 1,
    minWidth: 0,
  },
  fill: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  page: {
    width: '100%',
    alignSelf: 'center',
    gap: spacing.lg,
  },
  pageDesktop: {
    maxWidth: layout.maxWidth,
    paddingHorizontal: layout.pagePaddingDesktop,
    paddingVertical: 32,
  },
  pageTablet: {
    maxWidth: layout.maxWidth,
    paddingHorizontal: layout.pagePaddingTablet,
    paddingTop: 84,
    paddingBottom: 28,
    gap: spacing.lg,
  },
  pageMobile: {
    paddingHorizontal: layout.pagePaddingMobile,
    paddingTop: 80,
    paddingBottom: 24,
    gap: spacing.md,
  },
  pageFull: {
    padding: 0,
    gap: 0,
    maxWidth: 'none',
  },

  sidebar: {
    width: layout.sidebarWidth,
    height: '100%',
    padding: 20,
    paddingTop: 26,
  },
  sidebarTop: {
    paddingHorizontal: 6,
    marginBottom: 34,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoMark: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.5,
    lineHeight: 24,
  },
  logoTextLight: {
    color: '#FFFFFF',
  },
  logoAccent: {
    color: colors.primary2,
  },
  logoSub: {
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.6,
    color: colors.ink5,
    marginTop: 1,
  },
  logoSubLight: {
    color: 'rgba(255,255,255,0.45)',
  },
  navLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.8,
    color: 'rgba(255,255,255,0.35)',
    marginBottom: 10,
    paddingHorizontal: 12,
  },
  navList: {
    gap: 4,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    ...interactive,
  },
  navItemHover: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  navItemActive: {
    backgroundColor: 'rgba(52,245,164,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(52,245,164,0.22)',
  },
  navAccent: {
    position: 'absolute',
    left: -1,
    width: 3,
    height: 18,
    borderRadius: 2,
    backgroundColor: colors.neon,
  },
  navText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.66)',
  },
  navTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  liveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(52,245,164,0.14)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  liveTagDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.neon,
  },
  liveTagText: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: colors.neon,
  },
  sidebarSpacer: {
    flex: 1,
  },
  statusCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.lg,
    padding: 14,
    marginBottom: 14,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusPulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.neon,
  },
  statusTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statusText: {
    fontSize: 11,
    lineHeight: 16,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 6,
  },
  statusBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    height: 24,
    marginTop: 12,
  },
  statusBar: {
    flex: 1,
    borderRadius: 2,
    backgroundColor: colors.neon,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: radius.md,
    padding: 10,
  },
  userInfo: {
    flex: 1,
    minWidth: 0,
  },
  userName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  userRole: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.45)',
    marginTop: 1,
  },
  logoutButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    ...interactive,
  },

  mobileHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    height: 64,
    paddingHorizontal: layout.pagePaddingMobile,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  mobileHeaderTablet: {
    paddingHorizontal: layout.pagePaddingTablet,
  },
  mobileHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgAlt,
    ...interactive,
  },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 10,
  },
  bottomItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingVertical: 2,
    ...interactive,
  },
  bottomIconWrap: {
    width: 42,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomIconWrapActive: {
    backgroundColor: colors.primarySoft,
  },
  bottomIconWrapHover: {
    backgroundColor: colors.bgAlt,
  },
  bottomLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.ink4,
  },
  bottomLabelActive: {
    color: colors.primary2,
    fontWeight: '800',
  },
});
