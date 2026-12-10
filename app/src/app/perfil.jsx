import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AppShell from '../components/AppShell';
import { Avatar, Pill, PrimaryButton, Toggle } from '../components/UI';
import { useAuth } from '../contexts/AuthContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { useLinhas } from '../hooks/useLinhas';
import { useResponsive } from '../hooks/useResponsive';
import {
  colors,
  gradients,
  radius,
  shadow,
} from '../theme';

function LinhaConfig({ icon, titulo, descricao, children, ultimo = false }) {
  return (
    <View style={[styles.configRow, !ultimo && styles.configRowBorder]}>
      <View style={styles.configIcon}>
        <Ionicons name={icon} size={17} color={colors.primary2} />
      </View>
      <View style={styles.configCopy}>
        <Text style={styles.configTitle}>{titulo}</Text>
        {descricao ? (
          <Text style={styles.configDesc}>{descricao}</Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

function InfoRow({ label, valor, ultimo = false }) {
  return (
    <View style={[styles.infoRow, !ultimo && styles.infoRowBorder]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValor}>{valor}</Text>
    </View>
  );
}

export default function TelaPerfil() {
  const { desktop, phone, wide } = useResponsive();
  const { usuario, sair } = useAuth();
  const { favoritos, limparFavoritos } = useFavorites();
  const { linhas, modoOffline } = useLinhas();

  const [notificacoes, setNotificacoes] = useState(true);
  const [autoAtualizar, setAutoAtualizar] = useState(true);
  const [economia, setEconomia] = useState(false);

  const linhasAtivas = linhas.filter((linha) => linha.aoVivo).length;

  return (
    <AppShell active="perfil">
      <View style={styles.header}>
        <Text style={styles.eyebrow}>SUA CONTA</Text>
        <Text style={styles.title}>Perfil</Text>
        <Text style={styles.subtitle}>
          Preferências e informações da sua conta local.
        </Text>
      </View>

      <LinearGradient
        colors={gradients.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.perfilCard, !desktop && styles.perfilCardMobile]}
      >
        <View style={styles.perfilGlow} />
        <Avatar nome={usuario?.nome} size={desktop ? 72 : 64} dark />
        <View style={styles.perfilCopy}>
          <Text style={styles.perfilNome}>{usuario?.nome || 'Passageiro'}</Text>
          <View style={styles.perfilMetaRow}>
            <Ionicons
              name="location-outline"
              size={12}
              color="rgba(255,255,255,0.55)"
            />
            <Text style={styles.perfilMeta}>Região de Campinas • SP</Text>
          </View>
          <View style={styles.perfilBadges}>
            <Pill tone="dark" label="Conta local" />
            <Pill tone="dark" icon="shield-checkmark" label="Dados salvos" />
          </View>
        </View>
        <View
          style={[styles.perfilStats, !desktop && styles.perfilStatsMobile]}
        >
          <View style={styles.perfilStat}>
            <Text style={styles.perfilStatValor}>{favoritos.length}</Text>
            <Text style={styles.perfilStatLabel}>favoritos</Text>
          </View>
          <View style={styles.perfilStatDivider} />
          <View style={styles.perfilStat}>
            <Text style={styles.perfilStatValor}>{linhas.length}</Text>
            <Text style={styles.perfilStatLabel}>linhas</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={wide ? styles.colunas : styles.colunaUnica}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIcon}>
              <Ionicons name="options-outline" size={16} color={colors.primary2} />
            </View>
            <View>
              <Text style={styles.cardTitle}>Preferências</Text>
              <Text style={styles.cardSubtitle}>
                Ajuste como o app se comporta
              </Text>
            </View>
          </View>

          <LinhaConfig
            icon="notifications-outline"
            titulo="Notificações"
            descricao="Avisar quando o ônibus estiver chegando"
          >
            <Toggle value={notificacoes} onChange={setNotificacoes} />
          </LinhaConfig>

          <LinhaConfig
            icon="sync-outline"
            titulo="Atualização automática"
            descricao="Buscar posições a cada 30 segundos"
          >
            <Toggle value={autoAtualizar} onChange={setAutoAtualizar} />
          </LinhaConfig>

          <LinhaConfig
            icon="leaf-outline"
            titulo="Modo econômico"
            descricao="Reduzir atualizações em segundo plano"
          >
            <Toggle value={economia} onChange={setEconomia} />
          </LinhaConfig>

          <LinhaConfig
            icon="color-palette-outline"
            titulo="Tema"
            descricao="Aparência do aplicativo"
            ultimo
          >
            <View style={styles.temaChip}>
              <Ionicons name="moon" size={12} color={colors.violet} />
              <Text style={styles.temaTexto}>Escuro</Text>
            </View>
          </LinhaConfig>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIcon}>
              <Ionicons
                name="information-circle-outline"
                size={17}
                color={colors.primary2}
              />
            </View>
            <View>
              <Text style={styles.cardTitle}>Sobre o app</Text>
              <Text style={styles.cardSubtitle}>Detalhes e status do sistema</Text>
            </View>
          </View>

          <InfoRow label="Versão" valor="1.0.0" />
          <InfoRow label="Linhas monitoradas" valor={String(linhas.length)} />
          <InfoRow label="Linhas ao vivo" valor={String(linhasAtivas)} />
          <InfoRow label="Favoritos salvos" valor={String(favoritos.length)} />
          <InfoRow
            label="Servidor"
            valor={modoOffline ? 'Demonstração' : 'Conectado'}
          />
          <InfoRow
            label="Plataforma"
            valor={desktop ? 'Desktop' : phone ? 'Celular' : 'Tablet'}
            ultimo
          />

          <View style={styles.servidor}>
            <View
              style={[
                styles.servidorDot,
                { backgroundColor: modoOffline ? colors.amber : colors.accent2 },
              ]}
            />
            <Text style={styles.servidorTexto}>
              {modoOffline
                ? 'API indisponível — usando dados de demonstração'
                : 'API respondendo normalmente em tempo real'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIcon, styles.cardIconDanger]}>
            <Ionicons name="log-out-outline" size={17} color={colors.danger} />
          </View>
          <View style={styles.controleCopy}>
            <Text style={styles.cardTitle}>Encerrar sessão</Text>
            <Text style={styles.cardSubtitle}>
              Você voltará para a tela de entrada. Seus favoritos continuam
              salvos neste dispositivo.
            </Text>
          </View>
        </View>

        <View style={styles.acoesConta}>
          <PrimaryButton
            label="Sair da conta"
            icon="log-out-outline"
            variant="danger"
            style={styles.acaoBotao}
            onPress={() => sair()}
          />
          <PrimaryButton
            label="Limpar favoritos"
            icon="trash-outline"
            variant="ghost"
            style={styles.acaoBotao}
            onPress={limparFavoritos}
          />
        </View>
      </View>

      <Text style={styles.rodape}>
        BuddyBus • feito para quem não gosta de esperar no ponto.
      </Text>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 2,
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
  perfilCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    borderRadius: radius.xxl,
    padding: 26,
    overflow: 'hidden',
    flexWrap: 'wrap',
    ...shadow.card,
  },
  perfilCardMobile: {
    padding: 20,
    gap: 14,
    borderRadius: radius.xl,
  },
  perfilGlow: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(52,245,164,0.10)',
    right: -60,
    top: -120,
  },
  perfilCopy: {
    flex: 1,
    minWidth: 200,
  },
  perfilNome: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.6,
  },
  perfilMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  perfilMeta: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.55)',
  },
  perfilBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
  },
  perfilStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: radius.lg,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  perfilStatsMobile: {
    width: '100%',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  perfilStat: {
    alignItems: 'center',
    minWidth: 56,
  },
  perfilStatValor: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 26,
  },
  perfilStatLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.55)',
    marginTop: 2,
  },
  perfilStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  colunas: {
    flexDirection: 'row',
    gap: 18,
    alignItems: 'flex-start',
  },
  colunaUnica: {
    gap: 18,
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    ...shadow.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 14,
  },
  cardIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIconDanger: {
    backgroundColor: colors.dangerSoft,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.ink,
  },
  cardSubtitle: {
    fontSize: 11,
    color: colors.ink4,
    marginTop: 2,
  },
  controleCopy: {
    flex: 1,
  },
  configRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 13,
  },
  configRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  configIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.bgAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  configCopy: {
    flex: 1,
    minWidth: 0,
  },
  configTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink2,
  },
  configDesc: {
    fontSize: 11,
    color: colors.ink5,
    marginTop: 2,
    lineHeight: 16,
  },
  temaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.amberSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  temaTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.amber,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 11,
  },
  infoRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.ink4,
    flexShrink: 1,
  },
  infoValor: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink2,
    textAlign: 'right',
    flexShrink: 1,
  },
  servidor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.bgAlt,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginTop: 12,
  },
  servidorDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  servidorTexto: {
    fontSize: 10,
    color: colors.ink4,
    flex: 1,
    lineHeight: 14,
  },
  acoesConta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  acaoBotao: {
    flexGrow: 1,
    flexBasis: 180,
  },
  rodape: {
    textAlign: 'center',
    fontSize: 11,
    color: colors.ink5,
    paddingBottom: 6,
  },
});
