import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import AppShell from '../components/AppShell';
import LineCard from '../components/LineCard';
import { EmptyState, Pill, SectionHeader } from '../components/UI';
import { useFavorites } from '../contexts/FavoritesContext';
import { useLinhas } from '../hooks/useLinhas';
import { useResponsive } from '../hooks/useResponsive';
import {
  colors,
  gradients,
  interactive,
  radius,
  shadow,
  spacing,
} from '../theme';

export default function TelaFavoritos() {
  const router = useRouter();
  const { gridColumns } = useResponsive();
  const { linhas, carregando } = useLinhas();
  const { ehFavorito, alternarFavorito, limparFavoritos, favoritos } =
    useFavorites();

  const favoritas = linhas.filter((linha) => ehFavorito(linha.id_linha));

  const larguraCard =
    gridColumns === 1 ? '100%' : gridColumns === 2 ? '48.5%' : '31.9%';

  const abrirNoMapa = (linha) => {
    router.push({
      pathname: '/mapa',
      params: { id_linha: String(linha.id_linha) },
    });
  };

  return (
    <AppShell active="favoritos">
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.eyebrow}>ATALHOS</Text>
          <Text style={styles.title}>Seus favoritos</Text>
          <Text style={styles.subtitle}>
            As linhas que você mais usa, sempre à mão.
          </Text>
        </View>

        {favoritas.length > 0 ? (
          <Pressable onPress={limparFavoritos} style={styles.limpar}>
            <Ionicons name="trash-outline" size={14} color={colors.danger} />
            <Text style={styles.limparTexto}>Limpar</Text>
          </Pressable>
        ) : null}
      </View>

      {favoritas.length > 0 ? (
        <LinearGradient
          colors={gradients.heroRose}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroGlow} />
          <View style={styles.heroIcon}>
            <Ionicons name="heart" size={22} color={colors.pink} />
          </View>
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>
              {favoritas.length} {favoritas.length === 1 ? 'linha salva' : 'linhas salvas'}
            </Text>
            <Text style={styles.heroText}>
              Toque em uma linha para abrir o mapa já com ela selecionada.
            </Text>
          </View>
          <Pill tone="dark" label="Sincronizado neste dispositivo" />
        </LinearGradient>
      ) : null}

      <SectionHeader
        title="Linhas favoritas"
        subtitle={
          favoritas.length > 0
            ? `${favoritas.length} de ${favoritos.length} atalhos ativos`
            : 'Nenhuma linha salva ainda'
        }
        right={<Pill tone="pink" icon="heart" label="Favoritos" />}
        style={styles.section}
      />

      {carregando ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.primary2} />
          <Text style={styles.loadingText}>Carregando favoritos...</Text>
        </View>
      ) : favoritas.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="Nenhuma linha favorita ainda"
          message="Abra a tela de linhas e toque no coração de qualquer linha para salvá-la aqui. Seus favoritos ficam salvos neste dispositivo."
          actionLabel="Explorar linhas"
          onAction={() => router.push('/')}
        />
      ) : (
        <View style={styles.grid}>
          {favoritas.map((linha, indice) => (
            <View
              key={String(linha.id_linha)}
              style={[styles.gridItem, { width: larguraCard }]}
            >
              <LineCard
                linha={linha}
                index={indice}
                favorito
                onFavorito={() => alternarFavorito(linha.id_linha)}
                onAbrir={() => abrirNoMapa(linha)}
              />
            </View>
          ))}
        </View>
      )}

      <View style={styles.dica}>
        <View style={styles.dicaIcon}>
          <Ionicons name="bulb-outline" size={18} color={colors.amber} />
        </View>
        <View style={styles.dicaCopy}>
          <Text style={styles.dicaTitle}>Dica rápida</Text>
          <Text style={styles.dicaTexto}>
            Use o filtro “Favoritas” na tela de linhas para ver apenas os seus
            atalhos. O coração fica disponível em todos os cartões.
          </Text>
        </View>
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  headerCopy: {
    flex: 1,
    minWidth: 220,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.6,
    color: colors.ink5,
    marginBottom: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.9,
    color: colors.ink,
  },
  subtitle: {
    fontSize: 14,
    color: colors.ink4,
    marginTop: 4,
  },
  limpar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    ...interactive,
  },
  limparTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.danger,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: radius.xl,
    padding: 20,
    overflow: 'hidden',
    flexWrap: 'wrap',
    ...shadow.card,
  },
  heroGlow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(244,114,182,0.14)',
    right: -70,
    top: -100,
  },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(244,114,182,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(244,114,182,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: {
    flex: 1,
    minWidth: 200,
  },
  heroTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 3,
  },
  section: {
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18,
  },
  gridItem: {
    minWidth: 0,
  },
  loading: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 46,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    color: colors.ink4,
  },
  dica: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    ...shadow.soft,
  },
  dicaIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: colors.amberSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dicaCopy: {
    flex: 1,
  },
  dicaTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.ink,
  },
  dicaTexto: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.ink4,
    marginTop: 2,
  },
});
