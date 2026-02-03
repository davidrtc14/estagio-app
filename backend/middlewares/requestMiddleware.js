async function verifyRequest(req, res, next) {
    try {
        const { nome_documento, descricao, quantidade, setor_remetente_id, setor_destinatario_id, requerente_id, observacoes } = req.body;

        const qtd = Number(quantidade);
        const secRem = Number(setor_remetente_id);
        const secDest = Number(setor_destinatario_id);
        const req_id = Number(requerente_id);

        if (
            !nome_documento ||
            !quantidade ||
            !setor_remetente_id ||
            !setor_destinatario_id ||
            !requerente_id 
        ) {
            return res.status(400).json({ erro: 'Preencha todos os campos corretamente' });
        }

        const isString = (nome_documento) => typeof nome_documento === 'string' ? true : false;

        if (isString(nome_documento) === false) {
            return res.status(400).json({ erro: 'O campo "nome_documento" precisa ser do tipo string' });
        }

        if(observacoes && typeof observacoes !== 'string'){
            return res.status(400).json({ erro: 'O campo "observacoes" precisa ser do tipo string' });
        }

        if(descricao && typeof descricao !== 'string'){
            return res.status(400).json({ erro: 'O campo "descricao" precisa ser do tipo string' });
        }

        if (
            isNaN(qtd) || qtd < 1 ||
            isNaN(secRem) || secRem < 1 ||
            isNaN(secDest) || secDest < 1 ||
            isNaN(req_id) || req_id < 1 
        ) {
            return res.status(400).json({
                erro: 'O(s) campo(s) "quantidade", "setor_remetente_id", "setor_destinatario_id", "requerente_id", precisam ser números válidos (>= 1)'
            });
        }

        next()
    } catch (err) {
        return res.status(500).json({ erro: 'Erro no servidor' });
    }
}

export default { verifyRequest };