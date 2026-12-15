import { AppError } from '../utils/appError.js';

// SERVIÇO de Local — regras de negócio. Métodos: listar(), criar(dados).
export class LocaisService {
  constructor(repo) { this.repo = repo; }
  
  async listar(){
    return await this.repo.listarTodos();
  }

  async criar(dados){
    if(await this.repo.buscaPorNome(dados.nome)){
      throw new AppError("Já existe um local com esse nome.", 409)
    }
    return await this.repo.criar(dados);
  }
}
