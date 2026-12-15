import express from 'express';
import expressLayouts from 'express-ejs-layouts';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { criarRotas } from './routes/index.js';
import { naoEncontrado, middlewareDeErros } from './middlewares/erros.middleware.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export function criarApp() {
  const app = express();

  // EJS + layout (para a única tela: /eventos)
  app.set('view engine', 'ejs');
  app.set('views', join(__dirname, 'views'));
  app.use(expressLayouts);
  app.set('layout', 'layouts/base');

  // Corpos: JSON (API) e urlencoded (defensivo). Estáticos (css).
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(express.static(join(__dirname, '..', 'public')));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  app.use('/', criarRotas());

  app.use(naoEncontrado);
  app.use(middlewareDeErros);
  return app;
}
