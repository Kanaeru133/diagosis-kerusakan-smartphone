require('dotenv').config();
const app = require('./app');

const basePort = Number(process.env.PORT || 3000);

const startServer = (port) => {
  const server = app.listen(port, () => {
    console.log(`Sistem Diagnosa Handphone berjalan di http://localhost:${port}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      const nextPort = port + 1;
      console.log(`Port ${port} sudah digunakan, mencoba port ${nextPort}...`);
      startServer(nextPort);
      return;
    }

    throw error;
  });
};

startServer(basePort);
