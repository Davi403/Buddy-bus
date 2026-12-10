import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@buddybus:favoritos';
const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [favoritos, setFavoritos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let montado = true;

    async function carregar() {
      try {
        const salvo = await AsyncStorage.getItem(STORAGE_KEY);
        if (montado && salvo) {
          const lista = JSON.parse(salvo);
          if (Array.isArray(lista)) {
            setFavoritos(lista.map(Number));
          }
        }
      } catch (erro) {
        console.warn('Falha ao carregar favoritos:', erro);
      } finally {
        if (montado) setCarregando(false);
      }
    }

    carregar();
    return () => {
      montado = false;
    };
  }, []);

  const alternarFavorito = useCallback((id) => {
    const alvo = Number(id);
    setFavoritos((prev) => {
      const proximo = prev.includes(alvo)
        ? prev.filter((item) => item !== alvo)
        : [...prev, alvo];
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(proximo)).catch(() => {});
      return proximo;
    });
  }, []);

  const ehFavorito = useCallback(
    (id) => favoritos.includes(Number(id)),
    [favoritos]
  );

  const limparFavoritos = useCallback(() => {
    setFavoritos([]);
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({
      favoritos,
      carregando,
      alternarFavorito,
      ehFavorito,
      limparFavoritos,
    }),
    [favoritos, carregando, alternarFavorito, ehFavorito, limparFavoritos]
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const contexto = useContext(FavoritesContext);
  if (!contexto) {
    throw new Error('useFavorites deve ser usado dentro de FavoritesProvider');
  }
  return contexto;
}
