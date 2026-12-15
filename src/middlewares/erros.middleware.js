import { AppError } from '../utils/appError.js';
const ehApi = (req) => req.originalUrl.startsWith('/api');

// 404: JSON para a API, página para as telas.
export const naoEncontrado = (req, res) => {
  if (ehApi(req)) return res.status(404).json({ erro: `rota não encontrada: ${req.path}` });
  res.status(404).render('erros/erro', { titulo: 'Página não encontrada', codigo: 404, mensagem: `A página "${req.path}" não existe.` });
};

// Erro geral (4 parâmetros = middleware de erro do Express).
export const middlewareDeErros = (err, req, res, next) => {
  const codigo = err instanceof AppError ? err.status : 500;
  if (codigo >= 500) console.error(err);
  const mensagem = err instanceof AppError
    ? err.message
    : (process.env.NODE_ENV === 'production' ? 'Ocorreu um erro inesperado.' : err.message);
  if (ehApi(req)) return res.status(codigo).json({ erro: mensagem });
  res.status(codigo).render('erros/erro', { titulo: `Erro ${codigo}`, codigo, mensagem });
};
