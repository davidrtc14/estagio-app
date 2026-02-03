import registerModel from "../models/registerModel.js";
import bcrypt from 'bcrypt';

async function verifyRegister(req, res, next){
    try{
        const userName = req.body.username;
        const userEmail = req.body.email;
        const userPassword = req.body.userpassword;
        const setorId = req.body.setor_id;

        if(!userName || !userEmail || !userPassword || !setorId){
            return res.status(400).json({erro: 'Preencha todas as informações corretamente'});
        }

        if(userName.length < 3 || userEmail.length < 3 || userPassword.length < 3){
            return res.status(400).json({erro: 'Campos precisam de pelo menos três caractéres'});
        }

        const isEmail = (userEmail) => userEmail.includes('@') ? true : false

        if(isEmail(userEmail) === false){
            return res.status(400).json({erro: 'Email inválido'});
        }

        const existingEmail = await registerModel.verifyEmail(userEmail);

        if(existingEmail){
            return res.status(400).json({erro: 'Esse email já está cadastrado'});
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(userPassword, saltRounds);
        req.body.userpassword = hashedPassword;

        next();
    } catch(err){
        console.log(err);
        res.status(500).json({erro: 'Erro no servidor'});
    }
}

export default { verifyRegister }