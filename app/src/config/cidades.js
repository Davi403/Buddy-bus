export const CIDADES = [
  {
    id: 'valinhos',
    nome: 'Valinhos',
    latitude: -22.9698,
    longitude: -46.9974,
    latitudeDelta: 0.025,
    longitudeDelta: 0.025,
  },
  {
    id: 'campinas',
    nome: 'Campinas',
    latitude: -22.9058,
    longitude: -47.0727,
    latitudeDelta: 0.035,
    longitudeDelta: 0.035,
  },
  {
    id: 'sao-paulo',
    nome: 'São Paulo',
    latitude: -23.5163,
    longitude: -46.6235,
    latitudeDelta: 0.04,
    longitudeDelta: 0.04,
  },
];

export const ROTAS_BACKUP = {
  1: [
    { latitude: -22.9735, longitude: -47.0015 },
    { latitude: -22.9698, longitude: -46.9974 },
    { latitude: -22.9652, longitude: -46.993 },
  ],
  2: [
    { latitude: -22.909, longitude: -47.076 },
    { latitude: -22.9058, longitude: -47.0727 },
    { latitude: -22.9015, longitude: -47.068 },
  ],
  3: [
    { latitude: -23.521, longitude: -46.628 },
    { latitude: -23.5163, longitude: -46.6235 },
    { latitude: -23.511, longitude: -46.619 },
  ],
};

export function cidadeDaLinha(nomeLinha) {
  const alvo = String(nomeLinha || '').toLowerCase();
  return (
    CIDADES.find((cidade) => alvo.includes(cidade.nome.toLowerCase())) ||
    CIDADES[0]
  );
}
