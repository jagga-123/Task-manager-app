const net = require('node:net');
const app = require('./app');

const HOST = process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');
const START_PORT = Number(process.env.PORT || 5000);

function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.unref();
    server.once('error', () => resolve(false));
    server.listen({ port, host: HOST }, () => {
      server.close(() => resolve(true));
    });
  });
}

async function findPort(startPort) {
  const portEnv = process.env.PORT;

  if (portEnv) {
    return startPort;
  }

  for (let port = startPort; port < startPort + 50; port += 1) {
    // Try a small range so local dev can still start when 5000 is busy.
    if (await isPortAvailable(port)) {
      return port;
    }
  }

  throw new Error(`No free port found near ${startPort}.`);
}

async function start() {
  const port = await findPort(START_PORT);

  app.listen(port, HOST, () => {
    console.log(`Task Manager app running on http://${HOST}:${port}`);
  });
}

start().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
