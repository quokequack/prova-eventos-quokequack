// CONTROLLER de Local (API JSON). listar -> 200 json; criar -> 201 json.
// Lembre de dar bind nos métodos no construtor e de usar try/catch -> next(e).
export class LocaisController {
  constructor(service) { this.service = service }
  // TODO: listar(req,res,next), criar(req,res,next).

  listar = async (req, res) => {
    try {
      res.json(await this.service.listar())
    }catch(e){
      next(e)
    }
  }

  criar = async (req, res, next) => {
    try {
      res.status(201).json(await this.service.criar(req.body))
    }catch(e){
      next(e)
    }
  }

}
