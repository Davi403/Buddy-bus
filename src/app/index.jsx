import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import AppShell from '../components/AppShell';
import LineCard from '../components/LineCard';
import { EmptyState, Pill, SectionHeader, StatBlock } from '../components/UI';
import { useAuth } from '../contexts/AuthContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { useLinhas } from '../hooks/useLinhas';
import { useResponsive } from '../hooks/useResponsive';
import {
  colors,
  gradients,
  interactive,
  radius,
  shadow,
  softForAccent,
  spacing,
  tintForAccent,
} from '../theme';

const FILTROS = [
  { key: 'todas', label: 'Todas', icon: 'apps-outline', accent: colors.neon },
  { key: 'aovivo', label: 'Ao vivo', icon: 'pulse-outline', accent: colors.cyan },
  {
    key: 'favoritas',
    label: 'Favoritas',
    icon: 'heart-outline',
    accent: colors.pink,
  },
];

export default function TelaBuscaLinhas() {
  const router = useRouter();
  const { desktop, phone, wide, gridColumns } = useResponsive();
  const { usuario } = useAuth();
  const { ehFavorito, alternarFavorito, favoritos } = useFavorites();
  const { linhas, carregando, atualizando, modoOffline, atualizadoEm, recarregar } =
    useLinhas();

  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('todas');
  const [focoBusca, setFocoBusca] = useState(false);

  const primeiroNome = String(usuario?.nome || 'passageiro').trim().split(' ')[0];

  const linhasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return linhas.filter((linha) => {
      const combinaBusca =
        !termo ||
        String(linha.codigo || '').toLowerCase().includes(termo) ||
        String(linha.nome || '').toLowerCase().includes(termo);

      const combinaFiltro =
        filtro === 'todas' ||
        (filtro === 'aovivo' && linha.aoVivo) ||
        (filtro === 'favoritas' && ehFavorito(linha.id_linha));

      return combinaBusca && combinaFiltro;
    });
  }, [linhas, busca, filtro, ehFavorito]);

  const ativas = linhas.filter((linha) => linha.aoVivo);
  const veiculos = linhas.reduce(
    (total, linha) => total + (linha.veiculos || 0),
    0
  );
  const velocidadeMedia = ativas.length
    ? Math.round(
        ativas.reduce((total, linha) => total + (linha.velocidade || 0), 0) /
          ativas.length
      )
    : 0;

  const horaAtualizacao = atualizadoEm
    ? atualizadoEm.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '--:--';

  const larguraCard =
    gridColumns === 1 ? '100%' : gridColumns === 2 ? '48.5%' : '31.9%';

  const abrirNoMapa = (linha) => {
    router.push({
      pathname: '/mapa',
      params: { id_linha: String(linha.id_linha) },
    });
  };

  return (
    <AppShell active="linhas">
      <View style={styles.pageHeader}>
        <View style={styles.pageHeaderCopy}>
          <Text style={styles.eyebrow}>PAINEL DE LINHAS</Text>
          <Text style={styles.title}>Olá, {primeiroNome} 👋</Text>
          <Text style={styles.subtitle}>
            Veja o que está acontecendo no transporte agora.
          </Text>
        </View>

        <Pressable
          onPress={recarregar}
          style={styles.refresh}
          accessibilityLabel="Atualizar dados"
        >
          <View style={styles.refreshIcon}>
            <Ionicons
              name={atualizando ? 'sync' : 'refresh'}
              size={17}
              color={colors.primary2}
            />
          </View>
          <View>
            <Text style={styles.refreshLabel}>
              {atualizando ? 'Atualizando...' : 'Atualizar'}
            </Text>
            <Text style={styles.refreshHint}>última: {horaAtualizacao}</Text>
          </View>
        </Pressable>
      </View>

      {modoOffline ? (
        <View
          style={[
            styles.offlineBanner,
            { borderColor: tintForAccent(colors.amber, '40') },
          ]}
        >
          <Ionicons name="cloud-offline-outline" size={16} color={colors.amber} />
          <Text style={styles.offlineText}>
            Servidor indisponível. Exibindo dados de demonstração.
          </Text>
        </View>
      ) : null}

      <LinearGradient
        colors={gradients.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, desktop && styles.heroDesktop]}
      >
        <View style={styles.heroGlow} />
        <View style={styles.heroGlow2} />
        <View style={styles.heroGlow3} />

        <View style={styles.heroCopy}>
          <View style={styles.heroTag}>
            <View style={styles.heroTagDot} />
            <Text style={styles.heroTagText}>DADOS EM TEMPO REAL</Text>
          </View>

          <Text style={[styles.heroTitle, !desktop && styles.heroTitleMobile]}>
            Sua próxima viagem,{'\n'}sem adivinhação.
          </Text>

          <Text style={styles.heroText}>
            Acompanhe onde cada ônibus está, a velocidade e o status da linha
            antes mesmo de sair de casa.
          </Text>

          <View style={styles.heroStats}>
            <StatBlock
              value={ativas.length}
              label="linhas ativas"
              light
              tone={colors.neon}
            />
            <View style={styles.heroDivider} />
            <StatBlock
              value={veiculos}
              label="veículos na rua"
              light
              tone={colors.cyan}
            />
            {!phone ? (
              <>
                <View style={styles.heroDivider} />
                <StatBlock
                  value={velocidadeMedia}
                  suffix="km/h"
                  label="velocidade média"
                  light
                  tone={colors.amber}
                />
              </>
            ) : null}
          </View>
        </View>

        {desktop && wide ? (
          <View style={styles.heroArt}>
            <View style={styles.heroOrb}>
              <View style={styles.heroOrbRing} />
              <Ionicons name="bus" size={54} color="#FFFFFF" />
            </View>

            <View style={[styles.floatingChip, styles.floatingChipA]}>
              <View style={styles.floatingDot} />
              <Text style={styles.floatingText}>GPS ao vivo</Text>
            </View>

            <View style={[styles.floatingChip, styles.floatingChipB]}>
              <Ionicons name="navigate" size={12} color={colors.amber} />
              <Text style={styles.floatingText}>502 • 32 km/h</Text>
            </View>
          </View>
        ) : null}
      </LinearGradient>

      <View style={[styles.toolbar, !desktop && styles.toolbarMobile]}>
        <View
          style={[styles.searchBox, focoBusca && styles.searchBoxFocado]}
        >
          <Ionicons name="search" size={18} color={colors.ink5} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por código ou nome da linha..."
            placeholderTextColor={colors.ink5}
            value={busca}
            onChangeText={setBusca}
            onFocus={() => setFocoBusca(true)}
            onBlur={() => setFocoBusca(false)}
            autoCorrect={false}
            returnKeyType="search"
          />
          {busca.length > 0 ? (
            <Pressable onPress={() => setBusca('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.ink5} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.filtros}>
          {FILTROS.map((item) => {
            const ativo = filtro === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setFiltro(item.key)}
                style={[
                  styles.filtro,
                  ativo && styles.filtroAtivo,
                  ativo && { backgroundColor: softForAccent(item.accent) },
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={13}
                  color={ativo ? item.accent : colors.ink4}
                />
                <Text
                  style={[
                    styles.filtroTexto,
                    ativo && styles.filtroTextoAtivo,
                    ativo && { color: item.accent },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View>
        <SectionHeader
          title="Linhas disponíveis"
          subtitle={`${linhasFiltradas.length} de ${linhas.length} linhas`}
          accent={
            filtro === 'favoritas'
              ? colors.pink
              : filtro === 'aovivo'
                ? colors.cyan
                : colors.neon
          }
          right={
            modoOffline ? (
              <Pill tone="amber" icon="cloud-offline-outline" label="Offline" />
            ) : (
              <Pill tone="live" label="Sistema online" />
            )
          }
        />

        {carregando ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={colors.primary2} />
            <Text style={styles.loadingText}>Carregando linhas...</Text>
          </View>
        ) : linhasFiltradas.length === 0 ? (
          <EmptyState
            icon={filtro === 'favoritas' ? 'heart-outline' : 'search-outline'}
            accent={filtro === 'favoritas' ? colors.pink : colors.cyan}
            title={
              filtro === 'favoritas'
                ? 'Você ainda não tem favoritos'
                : 'Nenhuma linha encontrada'
            }
            message={
              filtro === 'favoritas'
                ? 'Toque no coração de uma linha para salvá-la aqui.'
                : `Não encontramos resultados para "${busca}". Tente outro termo.`
            }
            actionLabel={filtro === 'favoritas' ? 'Ver todas as linhas' : 'Limpar busca'}
            onAction={() => {
              if (filtro === 'favoritas') {
                setFiltro('todas');
              } else {
                setBusca('');
              }
            }}
          />
        ) : (
          <View style={styles.grid}>
            {linhasFiltradas.map((linha, indice) => (
              <View
                key={String(linha.id_linha)}
                style={[styles.gridItem, { width: larguraCard }]}
              >
                <LineCard
                  linha={linha}
                  index={indice}
                  favorito={ehFavorito(linha.id_linha)}
                  onFavorito={() => alternarFavorito(linha.id_linha)}
                  onAbrir={() => abrirNoMapa(linha)}
                />
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          BuddyBus • {favoritos.length} favorito(s) salvo(s) neste dispositivo
        </Text>
        <View style={styles.footerDot} />
        <Text style={styles.footerText}>Dados via GPS simulado</Text>
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  pageHeaderCopy: {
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
  refresh: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    ...shadow.soft,
    ...interactive,
  },
  refreshIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink2,
  },
  refreshHint: {
    fontSize: 10,
    color: colors.ink5,
    marginTop: 1,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  offlineText: {
    fontSize: 12,
    color: colors.amber,
    fontWeight: '600',
    flex: 1,
  },
  hero: {
    borderRadius: radius.xxl,
    padding: 26,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    ...shadow.card,
  },
  heroDesktop: {
    paddingHorizontal: 40,
    paddingVertical: 36,
    minHeight: 280,
  },
  heroGlow: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: 'rgba(167,139,250,0.34)',
    right: -60,
    top: -140,
  },
  heroGlow2: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(56,189,248,0.14)',
    left: '38%',
    bottom: -160,
  },
  heroGlow3: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(52,245,164,0.12)',
    right: 150,
    bottom: -110,
  },
  heroCopy: {
    flex: 1,
    zIndex: 2,
  },
  heroTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(52,245,164,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(52,245,164,0.24)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 14,
  },
  heroTagDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.neon,
  },
  heroTagText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.3,
    color: colors.neon,
  },
  heroTitle: {
    fontSize: 36,
    lineHeight: 41,
    fontWeight: '800',
    letterSpacing: -1.3,
    color: '#FFFFFF',
  },
  heroTitleMobile: {
    fontSize: 27,
    lineHeight: 32,
    letterSpacing: -0.9,
  },
  heroText: {
    fontSize: 13,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 12,
    maxWidth: 460,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 22,
    marginTop: 26,
    flexWrap: 'wrap',
  },
  heroDivider: {
    width: 1,
    height: 42,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  heroArt: {
    width: 280,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  heroOrb: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroOrbRing: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  floatingChip: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  floatingChipA: {
    top: 10,
    right: 4,
  },
  floatingChipB: {
    bottom: 18,
    left: 0,
  },
  floatingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.neon,
  },
  floatingText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  toolbarMobile: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  searchBox: {
    flex: 1,
    minWidth: 210,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    height: 46,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    ...shadow.soft,
  },
  searchBoxFocado: {
    borderColor: colors.neon,
    backgroundColor: colors.surfaceAlt,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.ink,
  },
  filtros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    ...shadow.soft,
  },
  filtro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.sm,
    ...interactive,
  },
  filtroAtivo: {
    backgroundColor: 'transparent',
  },
  filtroTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.ink4,
  },
  filtroTextoAtivo: {
    fontWeight: '800',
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
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexWrap: 'wrap',
    paddingTop: 4,
    paddingBottom: 8,
  },
  footerText: {
    fontSize: 11,
    color: colors.ink5,
  },
  footerDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.ink5,
  },
});
