import Constants from 'expo-constants';
import { Platform } from 'react-native';

const hostUri = Constants.expoConfig?.hostUri?.split(':')[0];

export const API_URL =
  Platform.OS === 'web'
    ? 'http://localhost:3000'
    : `http://${hostUri || '192.168.1.15'}:3000`;

export async function buscarLinhas() {
  const resposta = await fetch(`${API_URL}/linhas`);
  if (!resposta.ok) throw new Error('API indisponível');
  const dados = await resposta.json();
  if (!Array.isArray(dados) || dados.length === 0) throw new Error('Sem linhas');
  return dados;
}

export async function buscarRadar(idLinha) {
  const resposta = await fetch(`${API_URL}/linhas/${idLinha}/radar`);
  if (!resposta.ok) throw new Error('Radar indisponível');
  const dados = await resposta.json();
  return Array.isArray(dados) ? dados : [];
}

export async function buscarRota(idLinha) {
  const resposta = await fetch(`${API_URL}/linhas/${idLinha}/rota`);
  if (!resposta.ok) throw new Error('Rota indisponível');
  const dados = await resposta.json();
  return Array.isArray(dados) ? dados : [];
}
