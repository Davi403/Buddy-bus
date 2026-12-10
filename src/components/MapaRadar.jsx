import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { colors } from '../theme';

export default function MapaRadar({
  regiaoAtual,
  onibus = [],
  codigoLinha,
  rota = [],
}) {
  const mapRef = useRef(null);

  useEffect(() => {
    if (mapRef.current && regiaoAtual) {
      mapRef.current.animateToRegion(regiaoAtual, 800);
    }
  }, [regiaoAtual]);

  return (
    <MapView
      ref={mapRef}
      style={styles.mapa}
      initialRegion={regiaoAtual}
      showsUserLocation
      showsMyLocationButton={false}
      toolbarEnabled={false}
    >
      {rota.length > 1 ? (
        <>
          <Polyline
            coordinates={rota.map((ponto) => ({
              latitude: Number(ponto.latitude),
              longitude: Number(ponto.longitude),
            }))}
            strokeColor="rgba(52,245,164,0.26)"
            strokeWidth={9}
          />
          <Polyline
            coordinates={rota.map((ponto) => ({
              latitude: Number(ponto.latitude),
              longitude: Number(ponto.longitude),
            }))}
            strokeColor="#34F5A4"
            strokeWidth={4}
          />
        </>
      ) : null}

      {onibus.map((bus) => (
        <Marker
          key={bus.id_viagem}
          coordinate={{
            latitude: Number(bus.latitude),
            longitude: Number(bus.longitude),
          }}
          title={`Ônibus ${bus.numero_carro}`}
          description={`Linha ${codigoLinha} • ${bus.velocidade_kmh} km/h`}
        >
          <View style={styles.marcador}>
            <View style={styles.tag}>
              <Text style={styles.tagTexto}>{bus.numero_carro}</Text>
            </View>
            <View style={styles.dot}>
              <Ionicons name="bus" size={14} color={colors.navy} />
            </View>
          </View>
        </Marker>
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  mapa: {
    width: '100%',
    height: '100%',
  },
  marcador: {
    alignItems: 'center',
  },
  tag: {
    backgroundColor: 'rgba(25,17,107,0.96)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 4,
  },
  tagTexto: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.ink,
  },
  dot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary2,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
