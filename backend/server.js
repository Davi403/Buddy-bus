const path = require('path');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const DADOS_INICIAIS = {
  linhas: [
    { id_linha: 1, codigo: '502', nome: 'Valinhos - Centro / Rodoviária', tarifa: 5.2 },
    { id_linha: 2, codigo: '674', nome: 'Campinas - Terminal Central', tarifa: 5.95 },
    { id_linha: 3, codigo: '875A', nome: 'São Paulo - Terminal Tietê', tarifa: 4.4 },
  ],
  onibus: [
    { id_onibus: 1, id_linha: 1, numero_carro: '4501', ativo: 1 },
    { id_onibus: 2, id_linha: 2, numero_carro: '4502', ativo: 1 },
    { id_onibus: 3, id_linha: 3, numero_carro: '4503', ativo: 1 },
  ],
  posicoes_gps: [
    { id_posicao: 1, id_onibus: 1, latitude: -22.9698, longitude: -46.9974, velocidade_kmh: 32 },
    { id_posicao: 2, id_onibus: 2, latitude: -22.9058, longitude: -47.0727, velocidade_kmh: 40 },
    { id_posicao: 3, id_onibus: 3, latitude: -23.5163, longitude: -46.6235, velocidade_kmh: 35 },
  ],
  rotas_pontos: [
    { id_ponto: 1, id_linha: 1, ordem: 1, latitude: -22.9735, longitude: -47.0015 },
    { id_ponto: 2, id_linha: 1, ordem: 2, latitude: -22.9698, longitude: -46.9974 },
    { id_ponto: 3, id_linha: 1, ordem: 3, latitude: -22.9652, longitude: -46.9930 },
    { id_ponto: 4, id_linha: 2, ordem: 1, latitude: -22.9090, longitude: -47.0760 },
    { id_ponto: 5, id_linha: 2, ordem: 2, latitude: -22.9058, longitude: -47.0727 },
    { id_ponto: 6, id_linha: 2, ordem: 3, latitude: -22.9015, longitude: -47.0680 },
    { id_ponto: 7, id_linha: 3, ordem: 1, latitude: -23.5210, longitude: -46.6280 },
    { id_ponto: 8, id_linha: 3, ordem: 2, latitude: -23.5163, longitude: -46.6235 },
    { id_ponto: 9, id_linha: 3, ordem: 3, latitude: -23.5110, longitude: -46.6190 },
  ],
};

let dbPromise = null;

async function iniciarBanco() {
  const dbPath = process.env.VERCEL
    ? path.join('/tmp', 'buddybus.db')
    : path.join(__dirname, 'buddybus.db');

  try {
    const sqlite3 = require('sqlite3');
    const { open } = require('sqlite');

    const db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });

    await db.exec(`
      CREATE TABLE IF NOT EXISTS linhas (
        id_linha INTEGER PRIMARY KEY,
        codigo TEXT NOT NULL UNIQUE,
        nome TEXT NOT NULL,
        tarifa REAL NOT NULL
      );

      CREATE TABLE IF NOT EXISTS onibus (
        id_onibus INTEGER PRIMARY KEY,
        id_linha INTEGER NOT NULL,
        numero_carro TEXT NOT NULL UNIQUE,
        ativo INTEGER DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS posicoes_gps (
        id_posicao INTEGER PRIMARY KEY,
        id_onibus INTEGER NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        velocidade_kmh INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS rotas_pontos (
        id_ponto INTEGER PRIMARY KEY,
        id_linha INTEGER NOT NULL,
        ordem INTEGER NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL
      );
    `);

    const total = await db.get('SELECT COUNT(*) AS qtd FROM linhas');
    if (total.qtd === 0) {
      await db.exec(`
        INSERT INTO linhas (id_linha, codigo, nome, tarifa) VALUES
          (1, '502', 'Valinhos - Centro / Rodoviária', 5.20),
          (2, '674', 'Campinas - Terminal Central', 5.95),
          (3, '875A', 'São Paulo - Terminal Tietê', 4.40);

        INSERT INTO onibus (id_onibus, id_linha, numero_carro, ativo) VALUES
          (1, 1, '4501', 1),
          (2, 2, '4502', 1),
          (3, 3, '4503', 1);

        INSERT INTO posicoes_gps (id_posicao, id_onibus, latitude, longitude, velocidade_kmh) VALUES
          (1, 1, -22.9698, -46.9974, 32),
          (2, 2, -22.9058, -47.0727, 40),
          (3, 3, -23.5163, -46.6235, 35);

        INSERT INTO rotas_pontos (id_ponto, id_linha, ordem, latitude, longitude) VALUES
          (1, 1, 1, -22.9735, -47.0015),
          (2, 1, 2, -22.9698, -46.9974),
          (3, 1, 3, -22.9652, -46.9930),
          (4, 2, 1, -22.9090, -47.0760),
          (5, 2, 2, -22.9058, -47.0727),
          (6, 2, 3, -22.9015, -47.0680),
          (7, 3, 1, -23.5210, -46.6280),
          (8, 3, 2, -23.5163, -46.6235),
          (9, 3, 3, -23.5110, -46.6190);
      `);
      console.log('Dados iniciais de Valinhos, Campinas e São Paulo inseridos!');
    }

    return db;
  } catch (erro) {
    console.warn('SQLite indisponível, usando armazenamento em memória:', erro.message);
    return null;
  }
}

function obterBanco() {
  if (!dbPromise) {
    dbPromise = iniciarBanco();
  }
  return dbPromise;
}

const apiRouter = express.Router();

apiRouter.get('/', (req, res) => {
  res.json({ ok: true, servico: 'BuddyBus API' });
});

apiRouter.get('/health', (req, res) => {
  res.json({ ok: true, servico: 'BuddyBus API' });
});

apiRouter.get('/linhas', async (req, res) => {
  try {
    const db = await obterBanco();
    if (!db) {
      return res.json(DADOS_INICIAIS.linhas);
    }
    const rows = await db.all('SELECT id_linha, codigo, nome, tarifa FROM linhas');
    res.json(rows);
  } catch (erro) {
    console.error('Erro ao buscar linhas:', erro);
    res.status(500).json({ erro: 'Erro interno ao buscar linhas' });
  }
});

apiRouter.get('/linhas/:id/radar', async (req, res) => {
  const { id } = req.params;
  try {
    const db = await obterBanco();
    if (!db) {
      const idLinha = Number(id);
      const rows = DADOS_INICIAIS.onibus
        .filter((bus) => bus.id_linha === idLinha && bus.ativo === 1)
        .map((bus) => {
          const posicoes = DADOS_INICIAIS.posicoes_gps.filter(
            (pos) => pos.id_onibus === bus.id_onibus
          );
          const ultima = posicoes[posicoes.length - 1];
          return ultima
            ? {
                id_viagem: bus.id_onibus,
                numero_carro: bus.numero_carro,
                latitude: ultima.latitude,
                longitude: ultima.longitude,
                velocidade_kmh: ultima.velocidade_kmh,
              }
            : null;
        })
        .filter(Boolean);
      return res.json(rows);
    }

    const sql = `
      SELECT
        o.id_onibus AS id_viagem,
        o.numero_carro,
        p.latitude,
        p.longitude,
        p.velocidade_kmh
      FROM onibus o
      INNER JOIN posicoes_gps p ON p.id_posicao = (
        SELECT MAX(id_posicao)
        FROM posicoes_gps
        WHERE id_onibus = o.id_onibus
      )
      WHERE o.id_linha = ? AND o.ativo = 1
    `;
    const rows = await db.all(sql, [id]);
    res.json(rows);
  } catch (erro) {
    console.error('Erro ao buscar radar:', erro);
    res.status(500).json({ erro: 'Erro interno ao buscar posições' });
  }
});

apiRouter.get('/linhas/:id/rota', async (req, res) => {
  const { id } = req.params;
  try {
    const db = await obterBanco();
    if (!db) {
      const idLinha = Number(id);
      const rows = DADOS_INICIAIS.rotas_pontos
        .filter((ponto) => ponto.id_linha === idLinha)
        .sort((a, b) => a.ordem - b.ordem)
        .map(({ latitude, longitude }) => ({ latitude, longitude }));
      return res.json(rows);
    }

    const sql = `
      SELECT latitude, longitude
      FROM rotas_pontos
      WHERE id_linha = ?
      ORDER BY ordem ASC
    `;
    const rows = await db.all(sql, [id]);
    res.json(rows);
  } catch (erro) {
    console.error('Erro ao buscar rota:', erro);
    res.status(500).json({ erro: 'Erro interno ao buscar rota' });
  }
});

app.use('/api', apiRouter);
app.use('/', apiRouter);

if (require.main === module && !process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  obterBanco().then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Servidor BuddyBus (SQLite) rodando em http://localhost:${PORT}`);
    });
  });
}

module.exports = app;
