import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  accentForIndex,
  colors,
  gradientForLinha,
  interactive,
  radius,
  shadow,
  softForAccent,
  spacing,
  tintForAccent,
} from '../theme';
import { Pill } from './UI';

const POSICOES = [34, 57, 22, 68, 46];

function RotaPreview({ index, accent }) {
  const posicao = POSICOES[index % POSICOES.length];
  const posicaoLabel = Math.min(posicao, 86);

  return (
    <View style={styles.rota}>
      <View style={styles.rotaTrilho} />
      <View style={[styles.rotaTrilhoAtivo, { backgroundColor: accent }]} />

      {[8, 31, 55, 79, 94].map((esquerda, indice) => (
        <View
          key={indice}
          style={[
            styles.parada,
            { left: `${esquerda}%` },
            indice === 0 && styles.paradaInicio,
            indice === 0 && { borderColor: accent },
            indice === 4 && styles.paradaFim,
          ]}
        />
      ))}

      <View
        style={[
          styles.onibusMarca,
          { left: `${posicao}%`, backgroundColor: accent },
        ]}
      >
        <Ionicons name="bus" size={11} color={colors.navy} />
      </View>

      <View
        style={[
          styles.rotaLabel,
          { left: `${posicaoLabel}%`, backgroundColor: softForAccent(accent) },
        ]}
      >
        <Text style={[styles.rotaLabelText, { color: accent }]}>
          {40 + (index % 3) * 12} min
        </Text>
      </View>
    </View>
  );
}

function Meta({ icon, texto, color }) {
  return (
    <View style={styles.meta}>
      <Ionicons name={icon} size={13} color={color || colors.ink5} />
      <Text style={styles.metaTexto}>{texto}</Text>
    </View>
  );
}

export default function LineCard({
  linha,
  index = 0,
  favorito = false,
  onFavorito,
  onAbrir,
}) {
  const [hovered, setHovered] = useState(false);
  const gradiente = gradientForLinha(index);
  const accent = accentForIndex(index);
  const aoVivo = Boolean(linha.aoVivo);

  return (
    <Pressable
      onPress={onAbrir}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      accessibilityLabel={`Abrir linha ${linha.codigo} no mapa`}
      style={[
        styles.card,
        hovered && styles.cardHover,
        hovered && { borderColor: tintForAccent(accent, '66') },
      ]}
    >
      <View
        pointerEvents="none"
        style={[styles.cardGlow, { backgroundColor: accent }]}
      />

      <View style={styles.topo}>
        <LinearGradient
          colors={gradiente}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.codigoBox}
        >
          <Text style={styles.codigo}>{linha.codigo}</Text>
          <Text style={styles.codigoLabel}>LINHA</Text>
        </LinearGradient>

        <View style={styles.topoDir}>
          {aoVivo ? (
            <View
              style={[
                styles.statusPill,
                { backgroundColor: softForAccent(accent) },
              ]}
            >
              <View
                style={[styles.statusDot, { backgroundColor: accent }]}
              />
              <Text style={[styles.statusText, { color: accent }]}>
                {linha.velocidade || 0} km/h
              </Text>
            </View>
          ) : (
            <Pill tone="offline" label="Sem sinal" />
          )}

          <Pressable
            onPress={(evento) => {
              if (evento && evento.stopPropagation) evento.stopPropagation();
              if (onFavorito) onFavorito();
            }}
            hitSlop={8}
            accessibilityRole="button"
            style={[styles.favorito, favorito && styles.favoritoAtivo]}
            accessibilityLabel={
              favorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'
            }
          >
            <Ionicons
              name={favorito ? 'heart' : 'heart-outline'}
              size={18}
              color={favorito ? colors.pink : colors.ink5}
            />
          </Pressable>
        </View>
      </View>

      <Text numberOfLines={2} style={styles.nome}>
        {linha.nome}
      </Text>

      <View style={styles.metaLinha}>
        <Meta
          icon={aoVivo ? 'navigate' : 'alert-circle-outline'}
          color={aoVivo ? accent : undefined}
          texto={
            aoVivo
              ? `${linha.sentido || 'Ida'} • ${linha.veiculos || 1} veículo(s)`
              : 'Nenhum veículo conectado'
          }
        />
        <Meta
          icon="time-outline"
          texto={aoVivo ? `há ${linha.atualizadoHa || '6s'}` : 'aguardando GPS'}
        />
      </View>

      <RotaPreview index={index} accent={accent} />

      <View style={styles.rodape}>
        <View>
          <Text style={styles.tarifaLabel}>Tarifa</Text>
          <Text style={styles.tarifa}>
            {linha.tarifa != null
              ? `R$ ${Number(linha.tarifa).toFixed(2).replace('.', ',')}`
              : '—'}
          </Text>
        </View>

        <LinearGradient
          colors={gradiente}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.acao}
        >
          <Text style={styles.acaoTexto}>Ver no mapa</Text>
          <View style={styles.acaoIcone}>
            <Ionicons name="arrow-forward" size={14} color={colors.navy} />
          </View>
        </LinearGradient>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    ...shadow.card,
    ...interactive,
    transform: [{ translateY: 0 }],
  },
  cardGlow: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    opacity: 0.08,
    right: -80,
    top: -90,
  },
  cardHover: {
    transform: [{ translateY: -3 }],
  },
  topo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: 14,
  },
  codigoBox: {
    minWidth: 74,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  codigo: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 24,
  },
  codigoLabel: {
    fontSize: 7,
    fontWeight: '800',
    letterSpacing: 1.6,
    color: 'rgba(255,255,255,0.72)',
    marginTop: 2,
  },
  topoDir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  favorito: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.bgAlt,
    alignItems: 'center',
    justifyContent: 'center',
    ...interactive,
  },
  favoritoAtivo: {
    backgroundColor: colors.pinkSoft,
  },
  nome: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.25,
    lineHeight: 22,
  },
  metaLinha: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginTop: 8,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaTexto: {
    fontSize: 12,
    color: colors.ink4,
    fontWeight: '500',
  },
  rota: {
    height: 40,
    marginTop: 16,
    marginBottom: 4,
    justifyContent: 'center',
  },
  rotaTrilho: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.bgAlt,
  },
  rotaTrilhoAtivo: {
    position: 'absolute',
    left: 0,
    right: '38%',
    height: 4,
    borderRadius: 2,
  },
  parada: {
    position: 'absolute',
    top: 16,
    width: 8,
    height: 8,
    marginLeft: -4,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: colors.borderStrong,
  },
  paradaInicio: {
    borderColor: colors.primary2,
  },
  paradaFim: {
    borderColor: colors.accent2,
  },
  onibusMarca: {
    position: 'absolute',
    top: 8,
    width: 24,
    height: 24,
    marginLeft: -12,
    borderRadius: 12,
    backgroundColor: colors.primary2,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  rotaLabel: {
    position: 'absolute',
    top: -8,
    marginLeft: -22,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  rotaLabelText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.primary2,
  },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: 14,
    paddingTop: 14,
    gap: spacing.sm,
  },
  tarifaLabel: {
    fontSize: 10,
    color: colors.ink5,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  tarifa: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.ink2,
    marginTop: 1,
  },
  acao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radius.md,
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 8,
    ...interactive,
  },
  acaoTexto: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.navy,
  },
  acaoIcone: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: 'rgba(7,12,36,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
