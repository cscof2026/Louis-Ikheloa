import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const logFile = process.env.LOG_FILE ?? path.join(process.cwd(), 'logs', 'app.log');

(async () => {
  try {
    await fs.promises.mkdir(path.dirname(logFile), { recursive: true });
  } catch (e) {
    // ignore
  }
})();

function format(level: string, msg: string) {
  return `${new Date().toISOString()} [${level}] ${msg}\n`;
}

async function write(entry: string) {
  try {
    await fs.promises.appendFile(logFile, entry);
  } catch (err) {
    // fallback to console on logging failures
    // eslint-disable-next-line no-console
    console.error('Logger write failed:', err);
  }
}

const logger = {
  info: (msg: string) => write(format('INFO', msg)),
  warn: (msg: string) => write(format('WARN', msg)),
  error: (msg: string) => write(format('ERROR', msg)),
  log: (level: string, msg: string) => write(format(level, msg)),
};

export default logger;
