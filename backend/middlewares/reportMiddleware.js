async function verifyReport(req, res, next){
    try{
        const {titulo, descricao, usuario_nome ,usuario_id, setor_id} = req.body;

        const usuarioId = Number(usuario_id);
        const setorId = Number(setor_id);

        if(!titulo || !descricao || !usuario_nome || !usuario_id || !setor_id){
            return res.status(400).json({erro: 'Preencha todos os campos corretamente'});
        }

        if(isNaN(usuarioId) || isNaN(setorId)){
            return res.status(400).json({erro: 'Os campos "usuario_id" e "setor_id" precisam ser números'});
        }

        if(usuarioId <= 0 || setorId <= 0){
            return res.status(400).json({erro: 'Usuário ou setor não encontrado'});
        }

        next();

    } catch(err){
        console.log(err);
        return res.status(500).json({erro: 'Erro no servidor'});
    }
}

export default {verifyReport}