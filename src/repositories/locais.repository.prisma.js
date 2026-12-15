import { prisma } from '../config/database.js';
// REPOSITÓRIO de Local — a única camada que conversa com o Prisma.
// Métodos: listarTodos(), buscarPorId(id), criar({ nome, cidade }). Tudo assíncrono.
export class LocaisRepositoryPrisma {
  
  async listarTodos(){
    return await prisma.local.findMany();
  }

  async buscarPorId(id){
    return await prisma.local.findUnique({where: {id}})
  }

  async criar({nome, cidade}) {
    return await prisma.local.create({
      data: {
        nome: nome,
        cidade: cidade
      }
    })
  }
}
