import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';
import { useResponsive } from '../hooks/useResponsive';
import { colors, shadow } from '../theme';

const LARGURA = 1200;
const ALTURA = 800;

const RUAS = [
  {
    d: 'M -60 190 C 250 150 430 270 760 220 S 1120 260 1270 195',
    largura: 44,
  },
  {
    d: 'M -60 560 C 300 520 560 625 880 540 S 1160 575 1270 520',
    largura: 34,
  },
  {
    d: 'M 170 -60 C 200 210 120 420 260 870',
    largura: 36,
  },
  {
    d: 'M 880 -60 C 840 230 980 430 900 880',
    largura: 40,
  },
  {
    d: 'M 560 -60 C 540 240 630 520 540 880',
    largura: 24,
  },
  {
    d: 'M -60 360 C 260 330 620 390 1270 340',
    largura: 22,
  },
];

const QUARTEIRAO = { x: 70, y: 600, w: 150, h: 110 };
const PARQUE = { x: 690, y: 70, w: 170, h: 120 };

export default function MapaRadar({
  regiaoAtual,
  onibus = [],
  codigoLinha,
  rota = [],
  cidade,
}) {
  const { desktop } = useResponsive();
  const pulso = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animacao = Animated.loop(
      Animated.timing(pulso, {
        toValue: 1,
        duration: 1900,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      })
    );
    animacao.start();
    return () => animacao.stop();
  }, [pulso]);

  const geometria = useMemo(() => {
    const pontos = [];

    (rota || []).forEach((ponto) => {
      const lat = Number(ponto.latitude);
      const lng = Number(ponto.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        pontos.push({ lat, lng });
      }
    });

    (onibus || []).forEach((bus) => {
      const lat = Number(bus.latitude);
      const lng = Number(bus.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        pontos.push({ lat, lng });
      }
    });

    if (pontos.length === 0) {
      const centro = regiaoAtual || {
        latitude: -22.9698,
        longitude: -46.9974,
        latitudeDelta: 0.03,
        longitudeDelta: 0.03,
      };
      const delta = centro.latitudeDelta || 0.03;
      pontos.push(
        { lat: centro.latitude - delta / 2, lng: centro.longitude - delta / 2 },
        { lat: centro.latitude + delta / 2, lng: centro.longitude + delta / 2 }
      );
    }

    const lats = pontos.map((ponto) => ponto.lat);
    const lngs = pontos.map((ponto) => ponto.lng);

    let minLat = Math.min(...lats);
    let maxLat = Math.max(...lats);
    let minLng = Math.min(...lngs);
    let maxLng = Math.max(...lngs);

    const spanLat = Math.max(maxLat - minLat, 0.008);
    const spanLng = Math.max(maxLng - minLng, 0.008);

    minLat -= spanLat * 0.45;
    maxLat += spanLat * 0.45;
    minLng -= spanLng * 0.45;
    maxLng += spanLng * 0.45;

    const normalizar = (lat, lng) => {
      const x = (lng - minLng) / (maxLng - minLng);
      const y = (maxLat - lat) / (maxLat - minLat);
      return {
        x: (0.06 + Math.min(Math.max(x, 0), 1) * 0.88) * LARGURA,
        y: (0.08 + Math.min(Math.max(y, 0), 1) * 0.84) * ALTURA,
      };
    };

    const rotaPontos = (rota || [])
      .map((ponto) =>
        normalizar(Number(ponto.latitude), Number(ponto.longitude))
      )
      .filter((ponto) => Number.isFinite(ponto.x) && Number.isFinite(ponto.y));

    const marcadores = (onibus || []).map((bus) => {
      const posicao = normalizar(
        Number(bus.latitude),
        Number(bus.longitude)
      );
      return {
        ...bus,
        x: posicao.x,
        y: posicao.y,
        percentualX: (posicao.x / LARGURA) * 100,
        percentualY: (posicao.y / ALTURA) * 100,
      };
    });

    return { rotaPontos, marcadores };
  }, [rota, onibus, regiaoAtual]);

  const rotaString = geometria.rotaPontos
    .map((ponto) => `${ponto.x},${ponto.y}`)
    .join(' ');

  const escala = pulso.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 2.6],
  });
  const opacidade = pulso.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 0],
  });

  return (
    <View style={styles.container}>
      <Svg
        style={StyleSheet.absoluteFill}
        viewBox={`0 0 ${LARGURA} ${ALTURA}`}
        preserveAspectRatio="xMidYMid slice"
      >
        <Rect x={0} y={0} width={LARGURA} height={ALTURA} fill="#E9F0F9" />

        <Rect
          x={QUARTEIRAO.x}
          y={QUARTEIRAO.y}
          width={QUARTEIRAO.w}
          height={QUARTEIRAO.h}
          rx={10}
          fill="#DFE9F5"
        />
        <Rect
          x={PARQUE.x}
          y={PARQUE.y}
          width={PARQUE.w}
          height={PARQUE.h}
          rx={16}
          fill="#D9EFE2"
        />
        <Rect
          x={430}
          y={430}
          width={120}
          height={90}
          rx={10}
          fill="#DFE9F5"
        />
        <Rect
          x={960}
          y={390}
          width={140}
          height={100}
          rx={10}
          fill="#DFE9F5"
        />

        {Array.from({ length: 9 }).map((_, indice) => (
          <Line
            key={`h-${indice}`}
            x1={0}
            y1={80 + indice * 80}
            x2={LARGURA}
            y2={80 + indice * 80}
            stroke="#D8E3F0"
            strokeWidth={1}
            strokeDasharray="5 9"
          />
        ))}
        {Array.from({ length: 13 }).map((_, indice) => (
          <Line
            key={`v-${indice}`}
            x1={50 + indice * 92}
            y1={0}
            x2={50 + indice * 92}
            y2={ALTURA}
            stroke="#D8E3F0"
            strokeWidth={1}
            strokeDasharray="5 9"
          />
        ))}

        <Path
          d="M -20 740 C 180 690 300 770 520 710 S 880 640 1220 700"
          stroke="#CBE3F8"
          strokeWidth={26}
          fill="none"
          strokeLinecap="round"
        />

        {RUAS.map((rua, indice) => (
          <React.Fragment key={`rua-${indice}`}>
            <Path
              d={rua.d}
              stroke="#F8FBFF"
              strokeWidth={rua.largura}
              fill="none"
              strokeLinecap="round"
            />
            <Path
              d={rua.d}
              stroke="#D5E1EF"
              strokeWidth={1.4}
              strokeDasharray="9 11"
              fill="none"
            />
          </React.Fragment>
        ))}

        {geometria.rotaPontos.length > 1 ? (
          <>
            <Polyline
              points={rotaString}
              fill="none"
              stroke="#062E22"
              strokeWidth={9}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Polyline
              points={rotaString}
              fill="none"
              stroke="#34F5A4"
              strokeWidth={5.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Polyline
              points={rotaString}
              fill="none"
              stroke="#060426"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="3 7"
            />

            {geometria.rotaPontos.map((ponto, indice) => (
              <Circle
                key={`parada-${indice}`}
                cx={ponto.x}
                cy={ponto.y}
                r={indice === 0 || indice === geometria.rotaPontos.length - 1 ? 7 : 5}
                fill="#FFFFFF"
                stroke={
                  indice === 0
                    ? '#34F5A4'
                    : indice === geometria.rotaPontos.length - 1
                      ? '#A78BFA'
                      : '#060426'
                }
                strokeWidth={3}
              />
            ))}
          </>
        ) : null}
      </Svg>

      {desktop ? (
        <View style={styles.legenda}>
          <View style={styles.legendaIcone}>
            <Ionicons name="location" size={13} color={colors.navy} />
          </View>
          <View>
            <Text style={styles.legendaTitulo}>{cidade || 'Valinhos'}</Text>
            <Text style={styles.legendaSub}>São Paulo • Brasil</Text>
          </View>
        </View>
      ) : null}

      {desktop ? (
        <View style={styles.controles}>
          <View style={styles.controleBotao}>
            <Ionicons name="add" size={18} color={colors.ink2} />
          </View>
          <View style={styles.controleDivisor} />
          <View style={styles.controleBotao}>
            <Ionicons name="remove" size={18} color={colors.ink2} />
          </View>
        </View>
      ) : null}

      {desktop ? (
        <View style={styles.bussola}>
          <Ionicons name="compass" size={17} color={colors.primary2} />
        </View>
      ) : null}

      {geometria.marcadores.map((bus) => (
        <View
          key={bus.id_viagem}
          style={[
            styles.marcador,
            {
              left: `${bus.percentualX}%`,
              top: `${bus.percentualY}%`,
            },
          ]}
          pointerEvents="none"
        >
          <View style={styles.marcadorTag}>
            <Text style={styles.marcadorTagTexto}>{bus.numero_carro}</Text>
          </View>

          <Animated.View
            style={[
              styles.pulso,
              { transform: [{ scale: escala }], opacity: opacidade },
            ]}
          />

          <View style={styles.marcadorDot}>
            <Ionicons name="bus" size={13} color={colors.navy} />
          </View>
        </View>
      ))}

      <View style={styles.watermark}>
        <Ionicons name="map-outline" size={11} color={colors.ink4} />
        <Text style={styles.watermarkTexto}>
          Mapa ilustrativo • linha {codigoLinha || '—'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#E9F0F9',
  },
  legenda: {
    position: 'absolute',
    top: 84,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: 'rgba(25,17,107,0.94)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    ...shadow.soft,
  },
  legendaIcone: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: colors.primary2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendaTitulo: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.ink,
  },
  legendaSub: {
    fontSize: 9,
    color: colors.ink5,
    marginTop: 1,
  },
  controles: {
    position: 'absolute',
    right: 16,
    top: '42%',
    backgroundColor: 'rgba(25,17,107,0.94)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    ...shadow.soft,
  },
  controleBotao: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controleDivisor: {
    height: 1,
    backgroundColor: colors.border,
  },
  bussola: {
    position: 'absolute',
    right: 16,
    top: '52%',
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(25,17,107,0.94)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  marcador: {
    position: 'absolute',
    width: 44,
    height: 44,
    marginLeft: -22,
    marginTop: -22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulso: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primary2,
  },
  marcadorDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primary2,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  marcadorTag: {
    position: 'absolute',
    bottom: 32,
    width: 88,
    backgroundColor: 'rgba(25,17,107,0.96)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 3,
    alignItems: 'center',
    ...shadow.soft,
  },
  marcadorTagTexto: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.ink2,
  },
  watermark: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(25,17,107,0.9)',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  watermarkTexto: {
    fontSize: 9,
    fontWeight: '600',
    color: colors.ink4,
  },
});
