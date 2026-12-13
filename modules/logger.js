import { appendFile, mkdir } from 'node:fs/promises';

export function logRequest(req, res) {
  const start = Date.now();

  res.on('finish', async () => {
    const time = Date.now() - start;
    const line = `[${new Date(start).toISOString()}] ${req.method} ${req.url} ${res.statusCode} ${time}ms`;

    console.log(line);
    await mkdir('logs', { recursive: true });
    await appendFile('logs/requests.log', line + '\n');
  });
}