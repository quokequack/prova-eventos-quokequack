import { AppError } from '../utils/appError.js';
// SERVIÇO de Evento — inclui a REGRA DO 1-N: o local informado precisa EXISTIR
// (senão lance `new AppError('local inexistente', 404)`).
// Métodos: listar(), buscarPorId(id), criar({ titulo, data, vagas, localId }).
export class EventosService {
  constructor(repo, locaisRepo) { this.repo = repo; this.locaisRepo = locaisRepo; }
 
  async listar(){
    return await this.repo.listarTodos();
  }

  async criar(dados){
    if(await this.repo.buscaPorTitulo(dados.titulo)){
      throw new AppError("Já existe um evento com esse nome.", 409)
    }

    if(await this.locaisRepo.buscaPorId(dados.localId)){
      return await this.repo.criar(dados);
    } else {
      throw new AppError("Local informado não existe!", 404)
    }

  }
}
