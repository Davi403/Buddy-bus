import { useCallback, useEffect, useState } from 'react';
import { buscarLinhas, buscarRadar } from '../config/api';

const DADOS_BACKUP = [
  {
    id_linha: 1,
    codigo: '502',
    nome: 'Valinhos - Centro ↔ Rodoviária',
    tarifa: 5.2,
    aoVivo: true,
    velocidade: 38,
    veiculos: 1,
    sentido: 'Ida',
    atualizadoHa: '6s',
  },
  {
    id_linha: 2,
    codigo: '674',
    nome: 'Campinas ↔ Terminal Central',
    tarifa: 5.95,
    aoVivo: true,
    velocidade: 24,
    veiculos: 1,
    sentido: 'Volta',
    atualizadoHa: '12s',
  },
  {
    id_linha: 3,
    codigo: '875A',
    nome: 'São Paulo ↔ Terminal Tietê',
    tarifa: 4.4,
    aoVivo: false,
    velocidade: 0,
    veiculos: 0,
  },
];

export function useLinhas() {
  const [linhas, setLinhas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [modoOffline, setModoOffline] = useState(false);
  const [atualizadoEm, setAtualizadoEm] = useState(null);

  const carregar = useCallback(async () => {
    try {
      const lista = await buscarLinhas();

      const enriquecidas = await Promise.all(
        lista.map(async (item, index) => {
          const nome = String(item.nome || '').replace(' / ', ' ↔ ');
          const base = { ...item, nome };

          try {
            const onibus = await buscarRadar(item.id_linha);
            if (onibus.length > 0) {
              return {
                ...base,
                aoVivo: true,
                velocidade: Number(onibus[0].velocidade_kmh) || 0,
                veiculos: onibus.length,
                sentido: index % 2 === 0 ? 'Ida' : 'Volta',
                atualizadoHa: `${(index + 1) * 6}s`,
              };
            }
          } catch {

          }

          return { ...base, aoVivo: false, velocidade: 0, veiculos: 0 };
        })
      );

      setLinhas(enriquecidas);
      setModoOffline(false);
    } catch {
      setLinhas(DADOS_BACKUP);
      setModoOffline(true);
    } finally {
      setAtualizadoEm(new Date());
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
    const intervalo = setInterval(carregar, 30000);
    return () => clearInterval(intervalo);
  }, [carregar]);

  const recarregar = useCallback(async () => {
    setAtualizando(true);
    await carregar();
  }, [carregar]);

  return {
    linhas,
    carregando,
    atualizando,
    modoOffline,
    atualizadoEm,
    recarregar,
  };
}
