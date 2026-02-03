import departmentsModel from "../models/departmentsModel.js";

async function getAllDepartments(req, res){
    try{
        const response = await departmentsModel.getDepartments();
        return res.status(200).json({sucesso: 'Setores encontrados com sucesso', setores: response})
    } catch(err){
        console.log(err);
        return res.status(500).json({erro: 'Erro no servidor'});
    }
}

async function getDepartmentInfo(req, res){
    try{
        const id = req.params.id;
        const departmentInfo = await departmentsModel.getDepartmentInfo(id);

        if(!departmentInfo){
            return res.status(400).json({erro: 'Setor não encontrado!'});
        }
        
        return res.status(200).json({sucesso: 'Setor Encontrado!', setor: departmentInfo});
    } catch(err){
        console.log(err);
        return res.status(500).json({erro: 'Erro no servidor'});
    }
}

export default {getAllDepartments, getDepartmentInfo};