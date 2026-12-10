import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Logo } from '../components/AppShell';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive } from '../hooks/useResponsive';
import {
  colors,
  gradients,
  interactive,
  radius,
  shadow,
  softForAccent,
} from '../theme';

const DESTAQUES = [
  {
    icon: 'pulse',
    accent: colors.neon,
    texto: 'Posições de GPS atualizadas a cada segundo',
  },
  {
    icon: 'speedometer',
    accent: colors.cyan,
    texto: 'Velocidade e status de cada veículo',
  },
  {
    icon: 'heart',
    accent: colors.pink,
    texto: 'Salve suas linhas favoritas para acessar rápido',
  },
];

function PainelMarca({ desktop }) {
  return (
    <LinearGradient
      colors={gradients.navy}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.art, desktop ? styles.artDesktop : styles.artMobile]}
    >
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(167,139,250,0.18)', 'rgba(167,139,250,0.03)', 'rgba(167,139,250,0)']}
        locations={[0, 0.45, 1]}
        start={{ x: 1, y: 0 }}
        end={{ x: 0.15, y: 0.85 }}
        style={styles.glowViolet}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(52,245,164,0.14)', 'rgba(52,245,164,0)']}
        start={{ x: 0, y: 1 }}
        end={{ x: 0.75, y: 0.05 }}
        style={styles.glowMint}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(244,114,182,0.10)', 'rgba(244,114,182,0)']}
        start={{ x: 0.2, y: 1 }}
        end={{ x: 1, y: 0.35 }}
        style={styles.glowPink}
      />

      <View
        style={[
          styles.artInner,
          desktop ? styles.artInnerDesktop : styles.artInnerMobile,
        ]}
      >
        <Logo light />

        <View style={[styles.artCopy, !desktop && styles.artCopyMobile]}>
          <View style={[styles.tag, !desktop && styles.tagMobile]}>
            <View style={styles.tagDot} />
            <Text style={styles.tagText}>TRANSPORTE EM TEMPO REAL</Text>
          </View>

          <Text style={[styles.headline, !desktop && styles.headlineMobile]}>
            Chegue antes{'\n'}
            <Text style={styles.headlineAccent}>do ônibus.</Text>
          </Text>

          <Text style={[styles.artText, !desktop && styles.artTextMobile]}>
            Acompanhe as linhas de Valinhos, Campinas e São Paulo em um painel
            simples, rápido e feito para o seu dia.
          </Text>

          {desktop && (
            <View style={styles.destaques}>
              {DESTAQUES.map((item) => (
                <View key={item.icon} style={styles.destaque}>
                  <View
                    style={[
                      styles.destaqueIcon,
                      {
                        backgroundColor: softForAccent(item.accent),
                        borderColor: `${item.accent}33`,
                      },
                    ]}
                  >
                    <Ionicons name={item.icon} size={15} color={item.accent} />
                  </View>
                  <Text style={styles.destaqueText}>{item.texto}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {desktop && (
          <View style={styles.mockCard}>
            <LinearGradient
              colors={gradients.cyan}
              style={styles.mockIcon}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="bus" size={20} color={colors.navy} />
            </LinearGradient>
            <View style={styles.mockInfo}>
              <Text style={styles.mockLinha}>Linha 502</Text>
              <Text style={styles.mockRota}>Valinhos ↔ Rodoviária</Text>
            </View>
            <View style={styles.mockRight}>
              <View style={styles.mockLive}>
                <View style={styles.mockLiveDot} />
                <Text style={styles.mockLiveText}>AO VIVO</Text>
              </View>
              <Text style={styles.mockSpeed}>32 km/h</Text>
            </View>
          </View>
        )}
      </View>
    </LinearGradient>
  );
}

export default function TelaLogin() {
  const { entrar } = useAuth();
  const { desktop, height, width } = useResponsive();
  const [nome, setNome] = useState('');
  const [focado, setFocado] = useState(false);
  const [entrando, setEntrando] = useState(false);

  const dividido = desktop && width >= 1024 && height >= 600;

  const acessar = async () => {
    if (entrando) return;
    setEntrando(true);
    try {
      await entrar(nome);
    } finally {
      setEntrando(false);
    }
  };

  const formulario = (
    <View style={[styles.form, !dividido && styles.formMobile]}>
      <View style={[styles.formCard, !dividido && styles.formCardMobile]}>
        <View style={styles.eyebrow}>
          <View style={styles.eyebrowDot} />
          <Text style={styles.eyebrowText}>BEM-VINDO DE VOLTA</Text>
        </View>

        <Text style={styles.formTitle}>
          Entre para acompanhar suas{' '}
          <Text style={styles.formTitleAccent}>linhas</Text>
        </Text>
        <Text style={styles.formSubtitle}>
          Não precisa de senha. Só nos diga como você quer ser chamado.
        </Text>

        <Text style={styles.label}>Seu nome</Text>
        <View style={[styles.inputBox, focado && styles.inputBoxFocado]}>
          <Ionicons
            name="person-outline"
            size={18}
            color={focado ? colors.primary2 : colors.ink5}
          />
          <TextInput
            style={styles.input}
            placeholder="Digite seu nome"
            placeholderTextColor={colors.ink5}
            value={nome}
            onChangeText={setNome}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={acessar}
            onFocus={() => setFocado(true)}
            onBlur={() => setFocado(false)}
          />
        </View>

        <Pressable onPress={acessar} style={styles.botao}>
          <LinearGradient
            colors={gradients.brand}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.botaoGradiente}
          >
            {entrando ? (
              <ActivityIndicator size="small" color={colors.navy} />
            ) : (
              <Ionicons name="arrow-forward" size={18} color={colors.navy} />
            )}
            <Text style={styles.textoBotao}>
              {entrando ? 'Entrando...' : 'Entrar no painel'}
            </Text>
          </LinearGradient>
        </Pressable>

        <Text style={styles.aviso}>
          Acesso de demonstração — nenhuma senha é necessária.
        </Text>
      </View>

      {(dividido || height >= 680) && (
        <View style={styles.chips}>
          {[
            { icon: 'bus-outline', label: '3 linhas', accent: colors.neon },
            { icon: 'pulse-outline', label: 'GPS ao vivo', accent: colors.cyan },
            {
              icon: 'shield-checkmark-outline',
              label: '100% grátis',
              accent: colors.lime,
            },
          ].map((chip) => (
            <View key={chip.label} style={styles.chip}>
              <Ionicons name={chip.icon} size={13} color={chip.accent} />
              <Text style={styles.chipText}>{chip.label}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.tela}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" />

      {dividido ? (
        <View style={styles.split}>
          <PainelMarca desktop />
          <View style={styles.formSide}>
            <ScrollView
              contentContainerStyle={styles.formScroll}
              showsVerticalScrollIndicator={false}
            >
              {formulario}
            </ScrollView>
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.mobileScroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroWrap}>
            <PainelMarca />
          </View>
          {formulario}
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  split: {
    flex: 1,
    flexDirection: 'row',
  },
  art: {
    overflow: 'hidden',
    padding: 40,
    justifyContent: 'space-between',
  },
  artDesktop: {
    flex: 0.92,
    paddingHorizontal: 52,
    paddingVertical: 44,
  },
  artMobile: {
    maxWidth: 528,
    width: '100%',
    alignSelf: 'center',
    padding: 20,
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    ...shadow.card,
  },
  heroWrap: {
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  artInner: {
    width: '100%',
    alignSelf: 'center',
  },
  artInnerDesktop: {
    flex: 1,
    maxWidth: 620,
    justifyContent: 'space-between',
  },
  artInnerMobile: {
    maxWidth: 528,
  },
  glowViolet: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  glowMint: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  glowPink: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  artCopy: {
    marginTop: 36,
    maxWidth: 470,
  },
  artCopyMobile: {
    marginTop: 16,
    maxWidth: 520,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(52,245,164,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(52,245,164,0.24)',
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 5,
    marginBottom: 18,
  },
  tagDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.neon,
  },
  tagText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: colors.neon,
  },
  tagMobile: {
    paddingVertical: 4,
    marginBottom: 14,
  },
  headline: {
    fontSize: 48,
    lineHeight: 52,
    fontWeight: '800',
    letterSpacing: -1.8,
    color: '#FFFFFF',
  },
  headlineMobile: {
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -1.2,
  },
  headlineAccent: {
    color: colors.neon,
  },
  artText: {
    fontSize: 15,
    lineHeight: 23,
    color: 'rgba(255,255,255,0.62)',
    marginTop: 16,
    maxWidth: 360,
  },
  artTextMobile: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
  destaques: {
    marginTop: 30,
    gap: 13,
  },
  destaque: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  destaqueIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  destaqueText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.72)',
    flex: 1,
  },
  mockCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: radius.lg,
    padding: 14,
    maxWidth: 420,
  },
  mockIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mockInfo: {
    flex: 1,
  },
  mockLinha: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  mockRota: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.55)',
    marginTop: 2,
  },
  mockRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  mockLive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  mockLiveDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.neon,
  },
  mockLiveText: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: colors.neon,
  },
  mockSpeed: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  formSide: {
    flex: 1.08,
    backgroundColor: colors.bg,
  },
  formScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 40,
  },
  form: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  formMobile: {
    maxWidth: 560,
    paddingHorizontal: 16,
    marginTop: 10,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    padding: 28,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card,
  },
  formCardMobile: {
    padding: 20,
    borderRadius: radius.xl,
  },
  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  eyebrowDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.accent2,
  },
  eyebrowText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: colors.accent,
  },
  formTitle: {
    fontSize: 27,
    lineHeight: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
    color: colors.ink,
  },
  formTitleAccent: {
    color: colors.neon,
  },
  formSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.ink4,
    marginTop: 8,
    marginBottom: 22,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink2,
    marginBottom: 7,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    height: 50,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: 14,
  },
  inputBoxFocado: {
    borderColor: colors.neon,
    backgroundColor: colors.surfaceAlt,
    ...shadow.soft,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.ink,
  },
  botao: {
    marginTop: 16,
    borderRadius: radius.md,
    overflow: 'hidden',
    ...interactive,
    ...shadow.soft,
  },
  botaoGradiente: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  textoBotao: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy,
    letterSpacing: 0.2,
  },
  aviso: {
    fontSize: 11,
    color: colors.ink5,
    textAlign: 'center',
    marginTop: 14,
    lineHeight: 16,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.ink4,
  },
  mobileScroll: {
    flexGrow: 1,
    backgroundColor: colors.bg,
    paddingBottom: 16,
  },
});
