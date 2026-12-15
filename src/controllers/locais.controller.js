// CONTROLLER de Local (API JSON). listar -> 200 json; criar -> 201 json.
// Lembre de dar bind nos métodos no construtor e de usar try/catch -> next(e).
export class LocaisController {
  constructor(service) { this.service = service;
    for(constm of ['listar', 'criar']) this[m].bind(this)
   }
  // TODO: listar(req,res,next), criar(req,res,next).

  async listar(req, res, next){
    try {
      res.json(await this.service.listar())
    }catch(e){
      next(e)
    }
  }

  async criar(req, res, next) {
    try {
      res.status(201).json(await this.service.criar(req.body))
    }catch(e){
      next(e)
    }
  }
}
