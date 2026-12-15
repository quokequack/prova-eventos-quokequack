import { criarApp } from './src/app.js';
const PORT = process.env.PORT || 3000;
criarApp().listen(PORT, () => console.log(`Central de Eventos (prova final) em http://localhost:${PORT}`));
