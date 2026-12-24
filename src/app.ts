import express from 'express';
import helmet from 'helmet';
import NotFoundError from './common/errors/NotFoundError';
import correlationMiddleware from './common/middlewares/correlationMiddleware';
import errorMiddleware from './common/middlewares/errorMiddleware';
import requestLogger from './common/middlewares/requestLogger';
import routes from './routes';

const app = express();
app.use(helmet());
app.use(correlationMiddleware);
app.use(requestLogger);
app.use(express.json());

app.get('/health', (_req, res) => { res.json({ status: 'UP' }); });
app.use('/api', routes);
app.use((_req, _res, next) => next(new NotFoundError('Not found')));

// Must be last
app.use(errorMiddleware);

export default app;
