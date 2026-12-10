const app = require('../api/index');

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor BuddyBus (SQLite) rodando em http://localhost:${PORT}`);
});
