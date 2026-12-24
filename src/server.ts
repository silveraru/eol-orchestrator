import app from './app';
import { PORT } from './config/env';
import logger from './config/logger';

app.listen(PORT, () => logger.info(`Orchestrator running on port ${PORT}`));
