// CONTROLLER de Evento. API: listarApi -> 200 json; criar -> 201 json.
// TELA (SSR): pagina(req,res,next) deve renderizar 'eventos/index' com { titulo, eventos }.
export class EventosController {
  constructor(service) { this.service = service; }
  // TODO: listarApi, criar, pagina.

  listarApi = async (req, res) => {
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
