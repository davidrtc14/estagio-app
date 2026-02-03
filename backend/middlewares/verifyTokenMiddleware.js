import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

function verificarToken(req, res, next){

    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    const SECRET_KEY = process.env.SECRET_KEY;

    if(!token){
        return res.status(401).json({ erro: "Token não fornecido "});
    }

    jwt.verify(token, SECRET_KEY, (err, usuario) => {
        if(err) return res.status(403).json({erro: "Token inválido ou expirado"});
        
        req.usuario = usuario;
        next();
    });
}

export default {verificarToken};