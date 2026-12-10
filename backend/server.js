const express = require('express');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

let db;

async function iniciarBanco() {
  db = await open({
    filename: './buddybus.db',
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
}


app.get('/linhas', async (req, res) => {
  try {
    const rows = await db.all('SELECT id_linha, codigo, nome, tarifa FROM linhas');
    res.json(rows);
  } catch (erro) {
    console.error('Erro ao buscar linhas:', erro);
    res.status(500).json({ erro: 'Erro interno ao buscar linhas' });
  }
});


app.get('/linhas/:id/radar', async (req, res) => {
  const { id } = req.params;
  try {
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


app.get('/linhas/:id/rota', async (req, res) => {
  const { id } = req.params;
  try {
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

iniciarBanco().then(() => {
  app.listen(3000, '0.0.0.0', () => {
    console.log('Servidor BuddyBus (SQLite) rodando em http://localhost:3000');
  });
});