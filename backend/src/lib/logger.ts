import winston from 'winston';
import { config } from '../config/env';

const isProd = config.NODE_ENV === 'production';

const format = isProd
  ? winston.format.combine(
      winston.format.timestamp(),
      winston.format.errors({ stack: true }),
      winston.format.json()
    )
  : winston.format.combine(
      winston.format.timestamp({ format: 'HH:mm:ss' }),
      winston.format.colorize({ all: true }),
      winston.format.errors({ stack: true }),
      winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
        const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta, null, 2)}` : '';
        return `${timestamp} [${level}]: ${stack || message}${metaStr}`;
      })
    );

export const logger = winston.createLogger({
  level: isProd ? 'info' : 'debug',
  format,
  transports: [new winston.transports.Console()],
});
