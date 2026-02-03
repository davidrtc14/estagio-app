import loginModel from "../models/loginModel.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

async function login(req, res) {
    try {
        dotenv.config();

        const { email, userpassword } = req.body;

        if (!email || !userpassword) {
            return res.status(400).json({ erro: 'Preencha todos os campos corretamente' });
        }

        const result = await loginModel.login(email);

        if (!result) {
            return res.status(400).json({ erro: 'Email incorreto' });
        }

        const compareHash = await bcrypt.compare(userpassword, result.userpassword);

        if (!compareHash || compareHash === false) {
            return res.status(400).json({ erro: 'Senha incorreta' });
        }

        const SECRET_KEY = process.env.SECRET_KEY;

        const payload = { id: result.id };

        const token = jwt.sign(payload, SECRET_KEY, { expiresIn: "1h" });

        const { userpassword: _, ...userData } = result;

        return res.status(200).json({ sucesso: 'Login bem sucedido!', user: userData, token: token });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ erro: 'Erro no servidor' });
    }
}

export default { login };