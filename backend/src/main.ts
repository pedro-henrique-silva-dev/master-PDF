import { loadConfig } from './shared/config.js';
import { createLogger } from './shared/logger.js';
import { createApp } from './presentation/app.js';

const env = loadConfig();
const logger = createLogger(env);
const app = createApp(env, logger);

app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV }, 'PDFMaster API iniciada');
});
