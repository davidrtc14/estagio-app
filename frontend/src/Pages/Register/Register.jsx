import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Card from "../../components/MainCard/MainCard";
import Alert from "../../components/Alert/Alert.jsx";
import styles from "../Register/Register.module.css";
import Logo from '../../assets/arpb_logo.png';
import api from "../../services/api";

export default function Register() {
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchDepartments() {
      try {
        const res = await api.get("/departments");
        setDepartments(res.data.setores);
      } catch (err) {
        console.error("Erro ao buscar setores:", err.message);
      }
    }
    fetchDepartments();
  }, []);

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    userpassword: "",
    setor_id: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      await api.post("/register", formData);
      setFormData({ username: "", email: "", userpassword: "" });
      navigate("/login");
    } catch (err) {
      const errMsg = `Erro ao criar usuário: ${err.response.data.erro}`;
      setError(true);
      setErrorMessage(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    {error && (
      <Alert
      open={true}
      title={"Erro"}
      message={errorMessage}
      onClose={() => {
        setError(false);
        setErrorMessage("");
      }}
      />
    )};
    <div className={styles.cardContainer}>
      <Card>
        <div className={styles["register-container"]}>
          <div className={styles["div-1"]}>
            <h1>Já possui cadastro?</h1>
            <Link className={styles["login-text"]} to={"/login"}>
              Faça login aqui
            </Link>
          </div>

          <div className={styles["div-2"]}>
            <img src={Logo} id={styles['logo_img']}/>
            <div className={styles['form-container']}>
            <h1>Cadastre-se</h1>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Digite seu nome"
                required
              />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Digite seu E-mail"
                required
              />
              <input
                type="password"
                name="userpassword"
                value={formData.userpassword}
                onChange={handleChange}
                placeholder="Digite sua Senha"
                required
              />
              <select
                name="setor_id"
                value={formData.setor_id}
                onChange={handleChange}
                required
              >
                <option value="">Selecione um setor</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.descricao_setor}
                  </option>
                ))}
              </select>
              <button
                className={styles["form-button"]}
                type="submit"
                title={!formData.username || !formData.email || !formData.userpassword ? "Preencha todas as informações e selecione seu setor" : "Criar um novo cadastro"}
                disabled={
                  loading ||
                  !formData.username ||
                  !formData.email ||
                  !formData.userpassword
                }
              >
                Criar Cadastro
              </button>
            </form>
            </div>
          </div>
        </div>
      </Card>
      </div>
    </>
  );
}
