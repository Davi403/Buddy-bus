import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AppShell from '../components/AppShell';
import MapaRadar from '../components/MapaRadar';
import { Pill } from '../components/UI';
import { buscarLinhas, buscarRadar, buscarRota } from '../config/api';
import { CIDADES, ROTAS_BACKUP, cidadeDaLinha } from '../config/cidades';
import { useFavorites } from '../contexts/FavoritesContext';
import { useResponsive } from '../hooks/useResponsive';
import {
  accentForCidade,
  accentForIndex,
  colors,
  gradientForLinha,
  interactive,
  layout,
  radius,
  shadow,
  softForAccent,
} from '../theme';

const LINHAS_BACKUP = [
  {
    id_linha: 1,
    codigo: '502',
    nome: 'Valinhos - Centro / Rodoviária',
    tarifa: 5.2,
  },
  {
    id_linha: 2,
    codigo: '674',
    nome: 'Campinas - Terminal Central',
    tarifa: 5.95,
  },
  {
    id_linha: 3,
    codigo: '875A',
    nome: 'São Paulo - Terminal Tietê',
    tarifa: 4.4,
  },
];

function simularOnibus(linha, cidade) {
  const base = Number(linha?.id_linha) || 1;
  const espalhamento = 0.0035 + base * 0.0004;

  return [
    {
      id_viagem: base * 100 + 1,
      numero_carro: `45${base}1`,
      latitude: cidade.latitude + espalhamento,
      longitude: cidade.longitude + espalhamento * 0.7,
      velocidade_kmh: 24 + ((base * 7) % 18),
    },
    {
      id_viagem: base * 100 + 2,
      numero_carro: `45${base}2`,
      latitude: cidade.latitude - espalhamento * 0.8,
      longitude: cidade.longitude - espalhamento * 0.5,
      velocidade_kmh: 18 + ((base * 5) % 22),
    },
  ];
}

function ChipCidade({ cidade, ativa, onPress }) {
  const accent = accentForCidade(cidade.nome);

  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={`Ver cidade ${cidade.nome}`}
      style={[
        styles.cidadeChip,
        ativa && {
          backgroundColor: accent,
          borderColor: accent,
        },
      ]}
    >
      <Ionicons
        name={ativa ? 'location' : 'location-outline'}
        size={12}
        color={ativa ? colors.navy : colors.ink4}
      />
      <Text style={[styles.cidadeTexto, ativa && styles.cidadeTextoAtivo]}>
        {cidade.nome}
      </Text>
    </Pressable>
  );
}

function LinhaChip({ linha, index, ativa, onPress, compacto = false }) {
  const accent = accentForIndex(index);

  if (compacto) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityLabel={`Acompanhar linha ${linha.codigo}`}
        style={[
          styles.linhaChip,
          ativa && { backgroundColor: accent, borderColor: accent },
        ]}
      >
        <Text
          style={[
            styles.linhaChipTexto,
            ativa && { color: colors.navy },
          ]}
        >
          {linha.codigo}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={`Acompanhar linha ${linha.codigo}`}
      style={[
        styles.linhaRow,
        ativa && {
          borderColor: accent,
          backgroundColor: softForAccent(accent),
        },
      ]}
    >
      <LinearGradient
        colors={gradientForLinha(index)}
        style={styles.linhaRowCodigo}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.linhaRowCodigoTexto}>{linha.codigo}</Text>
      </LinearGradient>

      <View style={styles.linhaRowInfo}>
        <Text numberOfLines={1} style={styles.linhaRowNome}>
          {linha.nome}
        </Text>
        <Text style={styles.linhaRowHint}>
          {ativa ? 'Selecionada agora' : 'Toque para acompanhar'}
        </Text>
      </View>

      <Ionicons
        name={ativa ? 'radio-button-on' : 'ellipse-outline'}
        size={15}
        color={ativa ? colors.primary2 : colors.ink5}
      />
    </Pressable>
  );
}

function MiniStat({ icon, valor, label }) {
  return (
    <View style={styles.miniStat}>
      <Ionicons name={icon} size={13} color={colors.ink5} />
      <Text style={styles.miniStatValor}>{valor}</Text>
      <Text style={styles.miniStatLabel}>{label}</Text>
    </View>
  );
}

export default function TelaRadar() {
  const router = useRouter();
  const { desktop, width, height } = useResponsive();
  const painelLateral =
    desktop && width - layout.sidebarWidth >= 760;
  const alturaBaixa = height < 620;
  const { id_linha } = useLocalSearchParams();
  const { ehFavorito, alternarFavorito } = useFavorites();

  const [linhas, setLinhas] = useState([]);
  const [linhaSelecionada, setLinhaSelecionada] = useState(null);
  const [cidadeSelecionada, setCidadeSelecionada] = useState(CIDADES[0]);
  const [onibus, setOnibus] = useState([]);
  const [rota, setRota] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [modoOffline, setModoOffline] = useState(false);
  const [atualizadoEm, setAtualizadoEm] = useState(Date.now());
  const [, setTick] = useState(0);

  useEffect(() => {
    const intervalo = setInterval(() => setTick((valor) => valor + 1), 1000);
    return () => clearInterval(intervalo);
  }, []);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        const lista = await buscarLinhas();
        if (!ativo) return;

        setLinhas(lista);
        const alvo =
          lista.find(
            (linha) => Number(linha.id_linha) === Number(id_linha)
          ) || lista[0];
        setLinhaSelecionada(alvo);
        setCidadeSelecionada(cidadeDaLinha(alvo?.nome));
        setModoOffline(false);
      } catch {
        if (!ativo) return;

        setLinhas(LINHAS_BACKUP);
        const alvo =
          LINHAS_BACKUP.find(
            (linha) => Number(linha.id_linha) === Number(id_linha)
          ) || LINHAS_BACKUP[0];
        setLinhaSelecionada(alvo);
        setCidadeSelecionada(cidadeDaLinha(alvo?.nome));
        setModoOffline(true);
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregar();
    return () => {
      ativo = false;
    };
  }, [id_linha]);

  useEffect(() => {
    if (!linhaSelecionada) return;

    let ativo = true;
    const idLinha = linhaSelecionada.id_linha;

    async function carregarRota() {
      try {
        const pontos = await buscarRota(idLinha);
        if (ativo) setRota(pontos);
      } catch {
        if (ativo) setRota(ROTAS_BACKUP[idLinha] || []);
      }
    }

    async function carregarRadar() {
      try {
        const dados = await buscarRadar(idLinha);
        if (!ativo) return;

        setOnibus(
          dados.map((bus) => ({
            id_viagem: bus.id_viagem,
            numero_carro: bus.numero_carro,
            latitude: Number(bus.latitude),
            longitude: Number(bus.longitude),
            velocidade_kmh: Number(bus.velocidade_kmh),
          }))
        );
        setModoOffline(false);
        setAtualizadoEm(Date.now());
      } catch {
        if (!ativo) return;

        setModoOffline(true);
        setOnibus(simularOnibus(linhaSelecionada, cidadeSelecionada));
        setAtualizadoEm(Date.now());
      }
    }

    carregarRota();
    carregarRadar();

    const intervalo = setInterval(carregarRadar, 5000);
    return () => {
      ativo = false;
      clearInterval(intervalo);
    };
  }, [linhaSelecionada, cidadeSelecionada]);

  const selecionarCidade = useCallback(
    (cidade) => {
      setCidadeSelecionada({ ...cidade });
      const linhaDaCidade = linhas.find(
        (linha) => cidadeDaLinha(linha.nome).id === cidade.id
      );
      if (linhaDaCidade) setLinhaSelecionada(linhaDaCidade);
    },
    [linhas]
  );

  const selecionarLinha = useCallback((linha) => {
    setLinhaSelecionada(linha);
    const cidade = cidadeDaLinha(linha.nome);
    if (cidade) setCidadeSelecionada({ ...cidade });
  }, []);

  const centralizar = useCallback(() => {
    setCidadeSelecionada((atual) => ({ ...atual }));
  }, []);

  const velocidadeMedia = onibus.length
    ? Math.round(
        onibus.reduce(
          (total, bus) => total + (Number(bus.velocidade_kmh) || 0),
          0
        ) / onibus.length
      )
    : 0;

  const segundosAtras = Math.max(
    0,
    Math.floor((Date.now() - atualizadoEm) / 1000)
  );

  const favorita = linhaSelecionada
    ? ehFavorito(linhaSelecionada.id_linha)
    : false;

  const tocarFavorito = () => {
    if (linhaSelecionada) alternarFavorito(linhaSelecionada.id_linha);
  };

  const statusPill = modoOffline ? (
    <Pill tone="amber" icon="cloud-offline-outline" label="Modo demo" />
  ) : (
    <Pill tone="live" label="Ao vivo" />
  );

  const seletorCidades = (
    <View style={styles.seletor}>
      <Text style={styles.seletorLabel}>CIDADE</Text>
      <View style={styles.cidadesWrap}>
        {CIDADES.map((cidade) => (
          <ChipCidade
            key={cidade.id}
            cidade={cidade}
            ativa={cidadeSelecionada.id === cidade.id}
            onPress={() => selecionarCidade(cidade)}
          />
        ))}
      </View>
    </View>
  );

  return (
    <AppShell active="mapa" scroll={false} fullBleed>
      <View style={styles.root}>
        <MapaRadar
          regiaoAtual={cidadeSelecionada}
          onibus={onibus}
          codigoLinha={linhaSelecionada?.codigo}
          rota={rota}
          cidade={cidadeSelecionada.nome}
        />

        <View style={[styles.topBar, !desktop && styles.topBarMobile]}>
          <Pressable
            onPress={() => router.replace('/')}
            style={styles.backButton}
            accessibilityLabel="Voltar para as linhas"
          >
            <Ionicons name="arrow-back" size={18} color={colors.ink2} />
          </Pressable>

          <View style={styles.topInfo}>
            <Text style={styles.topEyebrow}>RADAR AO VIVO</Text>
            <View style={styles.topTitleRow}>
              <Text style={styles.topTitle}>
                {linhaSelecionada?.codigo || '—'}
              </Text>
              <Text numberOfLines={1} style={styles.topSub}>
                {linhaSelecionada?.nome || 'Carregando linha...'}
              </Text>
            </View>
          </View>

          {statusPill}
        </View>

        {painelLateral ? (
          <>

            <View style={styles.panel}>
              {seletorCidades}

              <View style={styles.seletor}>
                <Text style={styles.seletorLabel}>LINHAS</Text>
                <View style={styles.linhasLista}>
                  {linhas.map((linha, indice) => (
                    <LinhaChip
                      key={linha.id_linha}
                      linha={linha}
                      index={indice}
                      ativa={linhaSelecionada?.id_linha === linha.id_linha}
                      onPress={() => selecionarLinha(linha)}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.miniStats}>
                <MiniStat
                  icon="bus-outline"
                  valor={onibus.length}
                  label="veículos"
                />
                <MiniStat
                  icon="speedometer-outline"
                  valor={`${velocidadeMedia}`}
                  label="km/h média"
                />
                <MiniStat
                  icon="time-outline"
                  valor={`${segundosAtras}s`}
                  label="atualização"
                />
              </View>

              <View style={styles.panelAcoes}>
                <Pressable onPress={centralizar} style={styles.panelBotao}>
                  <Ionicons
                    name="locate-outline"
                    size={15}
                    color={colors.primary2}
                  />
                  <Text style={styles.panelBotaoTexto}>Centralizar mapa</Text>
                </Pressable>
                <Pressable
                  onPress={tocarFavorito}
                  accessibilityLabel={
                    favorita
                      ? 'Remover linha dos favoritos'
                      : 'Adicionar linha aos favoritos'
                  }
                  style={[
                    styles.panelFavorito,
                    favorita && styles.panelFavoritoAtivo,
                  ]}
                >
                  <Ionicons
                    name={favorita ? 'heart' : 'heart-outline'}
                    size={17}
                    color={favorita ? colors.pink : colors.ink4}
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.busCard}>
              <View style={styles.busCardTop}>
                <View style={styles.flex}>
                  <Text style={styles.busCardEyebrow}>LINHA SELECIONADA</Text>
                  <Text style={styles.busCardTitle}>
                    {linhaSelecionada?.codigo} • {cidadeSelecionada.nome}
                  </Text>
                </View>
                {statusPill}
              </View>

              <Text numberOfLines={1} style={styles.busCardRota}>
                {linhaSelecionada?.nome}
              </Text>

              <View style={styles.busLista}>
                {onibus.map((bus) => (
                  <View key={bus.id_viagem} style={styles.busRow}>
                    <View style={styles.busRowIcone}>
                      <Ionicons
                        name="bus"
                        size={14}
                        color={colors.primary2}
                      />
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.busNumero}>
                        Ônibus {bus.numero_carro}
                      </Text>
                      <Text style={styles.busCoords}>
                        {Number(bus.latitude).toFixed(4)},{' '}
                        {Number(bus.longitude).toFixed(4)}
                      </Text>
                    </View>
                    <View style={styles.busVelocidade}>
                      <Text style={styles.busVelocidadeValor}>
                        {bus.velocidade_kmh}
                      </Text>
                      <Text style={styles.busVelocidadeUnidade}>km/h</Text>
                    </View>
                  </View>
                ))}

                {onibus.length === 0 ? (
                  <Text style={styles.semOnibus}>
                    Nenhum veículo conectado nesta linha agora.
                  </Text>
                ) : null}
              </View>

              <View style={styles.busCardFooter}>
                <Text style={styles.busCardFooterTexto}>
                  Atualizado há {segundosAtras}s
                </Text>
                <View style={styles.busCardFooterDot} />
                <Text style={styles.busCardFooterTexto}>
                  {rota.length} pontos na rota
                </Text>
              </View>
            </View>
          </>
        ) : (
          <>
            {!alturaBaixa ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={desktop ? styles.mobileCidadesDesktop : undefined}
                contentContainerStyle={styles.mobileCidades}
              >
                {CIDADES.map((cidade) => (
                  <ChipCidade
                    key={cidade.id}
                    cidade={cidade}
                    ativa={cidadeSelecionada.id === cidade.id}
                    onPress={() => selecionarCidade(cidade)}
                  />
                ))}
              </ScrollView>
            ) : null}

            <ScrollView
              style={[
                styles.mobileSheet,
                { maxHeight: Math.max(140, height - 226) },
              ]}
              contentContainerStyle={styles.sheetContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.sheetHandle} />

              {alturaBaixa ? seletorCidades : null}

              <View style={styles.sheetHeader}>
                <LinearGradient
                  colors={gradientForLinha(
                    Math.max(
                      0,
                      linhas.findIndex(
                        (linha) =>
                          linha.id_linha === linhaSelecionada?.id_linha
                      )
                    )
                  )}
                  style={styles.sheetCodigo}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.sheetCodigoTexto}>
                    {linhaSelecionada?.codigo || '—'}
                  </Text>
                </LinearGradient>

                <View style={styles.flex}>
                  <Text numberOfLines={1} style={styles.sheetTitle}>
                    {linhaSelecionada?.nome || 'Carregando...'}
                  </Text>
                  <Text style={styles.sheetSub}>
                    {cidadeSelecionada.nome} • {onibus.length} veículo(s)
                  </Text>
                </View>

                <Pressable
                  onPress={tocarFavorito}
                  style={[
                    styles.sheetFavorito,
                    favorita && styles.sheetFavoritoAtivo,
                  ]}
                >
                  <Ionicons
                    name={favorita ? 'heart' : 'heart-outline'}
                    size={18}
                    color={favorita ? colors.pink : colors.ink4}
                  />
                </Pressable>
              </View>

              <View style={styles.miniStats}>
                <MiniStat
                  icon="bus-outline"
                  valor={onibus.length}
                  label="veículos"
                />
                <MiniStat
                  icon="speedometer-outline"
                  valor={`${velocidadeMedia}`}
                  label="km/h média"
                />
                <MiniStat
                  icon="time-outline"
                  valor={`${segundosAtras}s`}
                  label="atualização"
                />
              </View>

              <View style={styles.mobileLinhas}>
                <Text style={styles.seletorLabel}>LINHA</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.linhasChips}
                >
                  {linhas.map((linha, indice) => (
                    <LinhaChip
                      key={linha.id_linha}
                      linha={linha}
                      index={indice}
                      compacto
                      ativa={linhaSelecionada?.id_linha === linha.id_linha}
                      onPress={() => selecionarLinha(linha)}
                    />
                  ))}
                </ScrollView>
              </View>

              <View style={styles.sheetFooter}>
                <Pressable onPress={centralizar} style={styles.panelBotao}>
                  <Ionicons
                    name="locate-outline"
                    size={14}
                    color={colors.primary2}
                  />
                  <Text style={styles.panelBotaoTexto}>Centralizar</Text>
                </Pressable>
                <Text style={styles.sheetFooterTexto}>
                  {modoOffline ? 'Dados simulados' : 'GPS em tempo real'}
                </Text>
              </View>
            </ScrollView>
          </>
        )}

        {carregando ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={colors.primary2} />
            <Text style={styles.loadingText}>Sintonizando o radar...</Text>
          </View>
        ) : null}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgAlt,
  },
  flex: {
    flex: 1,
    minWidth: 0,
  },

  topBar: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(25,17,107,0.94)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...shadow.card,
    zIndex: 20,
  },
  topBarMobile: {
    top: 76,
    left: 12,
    right: 12,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: colors.bgAlt,
    alignItems: 'center',
    justifyContent: 'center',
    ...interactive,
  },
  topInfo: {
    flex: 1,
    minWidth: 0,
  },
  topEyebrow: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: colors.ink5,
  },
  topTitleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 1,
  },
  topTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
  },
  topSub: {
    flex: 1,
    fontSize: 11,
    color: colors.ink4,
  },

  panel: {
    position: 'absolute',
    top: 84,
    left: 16,
    width: 330,
    backgroundColor: 'rgba(25,17,107,0.96)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: 16,
    gap: 16,
    ...shadow.card,
    zIndex: 15,
  },
  seletor: {
    gap: 8,
  },
  seletorLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.3,
    color: colors.ink5,
  },
  cidadesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cidadeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.bgAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 7,
    ...interactive,
  },
  cidadeTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.ink4,
  },
  cidadeTextoAtivo: {
    color: colors.navy,
  },
  linhasLista: {
    gap: 6,
  },
  linhaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    ...interactive,
  },
  linhaRowAtiva: {
    borderColor: colors.neon,
    backgroundColor: colors.primarySoft,
  },
  linhaRowCodigo: {
    width: 44,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linhaRowCodigoTexto: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  linhaRowInfo: {
    flex: 1,
    minWidth: 0,
  },
  linhaRowNome: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.ink2,
  },
  linhaRowHint: {
    fontSize: 9,
    color: colors.ink5,
    marginTop: 1,
  },
  linhaChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    ...interactive,
  },
  linhaChipAtiva: {
    backgroundColor: colors.primary2,
    borderColor: colors.primary2,
  },
  linhaChipTexto: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.ink3,
  },
  linhaChipTextoAtivo: {
    color: colors.navy,
  },
  miniStats: {
    flexDirection: 'row',
    backgroundColor: colors.bgAlt,
    borderRadius: radius.md,
    paddingVertical: 10,
  },
  miniStat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  miniStatValor: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.4,
  },
  miniStatLabel: {
    fontSize: 9,
    color: colors.ink5,
    textAlign: 'center',
  },
  panelAcoes: {
    flexDirection: 'row',
    gap: 8,
  },
  panelBotao: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingVertical: 10,
    ...interactive,
  },
  panelBotaoTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary2,
  },
  panelFavorito: {
    width: 40,
    borderRadius: radius.md,
    backgroundColor: colors.bgAlt,
    alignItems: 'center',
    justifyContent: 'center',
    ...interactive,
  },
  panelFavoritoAtivo: {
    backgroundColor: colors.pinkSoft,
  },

  busCard: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 380,
    backgroundColor: 'rgba(25,17,107,0.97)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: 16,
    gap: 10,
    ...shadow.card,
    zIndex: 15,
  },
  busCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  busCardEyebrow: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.3,
    color: colors.ink5,
  },
  busCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.ink,
    marginTop: 2,
  },
  busCardRota: {
    fontSize: 11,
    color: colors.ink4,
    marginTop: -4,
  },
  busLista: {
    gap: 6,
    marginTop: 2,
  },
  busRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 8,
  },
  busRowIcone: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  busNumero: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink2,
  },
  busCoords: {
    fontSize: 9,
    color: colors.ink5,
    marginTop: 1,
  },
  busVelocidade: {
    alignItems: 'flex-end',
  },
  busVelocidadeValor: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.accent,
    lineHeight: 17,
  },
  busVelocidadeUnidade: {
    fontSize: 8,
    color: colors.ink5,
  },
  semOnibus: {
    fontSize: 11,
    color: colors.ink5,
    textAlign: 'center',
    paddingVertical: 12,
  },
  busCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  busCardFooterTexto: {
    fontSize: 10,
    color: colors.ink5,
  },
  busCardFooterDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.ink5,
  },

  mobileCidades: {
    position: 'absolute',
    top: 138,
    left: 12,
    right: 12,
    gap: 6,
    paddingRight: 24,
  },
  mobileCidadesDesktop: {
    top: 84,
  },
  mobileSheet: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 10,
    backgroundColor: 'rgba(25,17,107,0.98)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    ...shadow.card,
    zIndex: 15,
  },
  sheetContent: {
    padding: 14,
    gap: 11,
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    alignSelf: 'center',
    marginBottom: -2,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sheetCodigo: {
    width: 52,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetCodigoTexto: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  sheetTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.ink,
  },
  sheetSub: {
    fontSize: 10,
    color: colors.ink4,
    marginTop: 2,
  },
  sheetFavorito: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.bgAlt,
    alignItems: 'center',
    justifyContent: 'center',
    ...interactive,
  },
  sheetFavoritoAtivo: {
    backgroundColor: colors.pinkSoft,
  },
  mobileLinhas: {
    gap: 7,
  },
  linhasChips: {
    gap: 6,
    paddingRight: 20,
  },
  sheetFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sheetFooterTexto: {
    fontSize: 10,
    color: colors.ink5,
    flex: 1,
    textAlign: 'right',
  },

  loading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(13,6,82,0.86)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    zIndex: 30,
  },
  loadingText: {
    fontSize: 12,
    color: colors.ink4,
    fontWeight: '600',
  },
});
