import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import { env } from './config/env.js';

const app = express();

app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json());

app.use('/api', routes);

app.use((_req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

export default app;