import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@buddybus:usuario';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let montado = true;

    async function carregar() {
      try {
        const salvo = await AsyncStorage.getItem(STORAGE_KEY);
        if (montado && salvo) {
          setUsuario(JSON.parse(salvo));
        }
      } catch (erro) {
        console.warn('Falha ao carregar usuário:', erro);
      } finally {
        if (montado) setCarregando(false);
      }
    }

    carregar();
    return () => {
      montado = false;
    };
  }, []);

  async function entrar(nome) {
    const dados = { nome: String(nome || '').trim() || 'Passageiro' };
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
    } catch (erro) {
      console.warn('Falha ao salvar usuário:', erro);
    }
    setUsuario(dados);
    return dados;
  }

  async function sair() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (erro) {
      console.warn('Falha ao remover usuário:', erro);
    }
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, carregando, entrar, sair }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return contexto;
}
