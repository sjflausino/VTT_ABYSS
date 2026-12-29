import { Router } from 'express';
import investigatorsRouter from './investigators';
import scenesRouter from './scenes';
import tokensRouter from './tokens';
import journalRouter from './journal';
import notesRouter from './notes';
import chatRouter from './chat';
import authRouter from './auth';
import worldsRouter from './worlds';
import settingsRouter from './settings';

const apiRouter = Router();

apiRouter.use('/investigators', investigatorsRouter);
apiRouter.use('/scenes', scenesRouter);
apiRouter.use('/tokens', tokensRouter);
apiRouter.use('/journal', journalRouter);
apiRouter.use('/notes', notesRouter);
apiRouter.use('/chat', chatRouter);
apiRouter.use('/worlds', worldsRouter);
apiRouter.use('/', authRouter);
apiRouter.use('/', settingsRouter);

export default apiRouter;
