import { prisma } from '../config/database.js';
// REPOSITÓRIO de Evento.
// IMPORTANTE: na listagem, TRAGA JUNTO o local de cada evento (include) — a API e a
// tela precisam do nome do local. Métodos: listarTodos(), buscarPorId(id), criar(dados).
export class EventosRepositoryPrisma {

  async listarTodos(){
    return (await prisma.evento.findMany()).includes("local");
  }

  async buscarPorId(id){
    return await prisma.evento.findUnique({where: {id}})
  }

  async criar(dados) {
    return await prisma.local.create({
      data: dados
    })
  }
}
