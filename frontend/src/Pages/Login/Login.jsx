import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "../Login/Login.module.css";
import Card from "../../components/MainCard/MainCard";
import Alert from "../../components/Alert/Alert.jsx";
import Logo from '../../assets/arpb_logo.png';
import api from "../../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    userpassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const res = await api.post("/login", formData);
      setFormData({ email: "", userpassword: "" });

      const user = JSON.stringify(res.data.user);
      localStorage.setItem("user", user);

      const token = res.data.token;
      localStorage.setItem("token", token);
      navigate('/home');
    } catch (err) {
      if (err.response && err.response.data && err.response.data.erro) {
        const errMsg = `Erro ao efetuar login: ${err.response.data.erro}`;
        setErrorMessage(errMsg);
        setError(true);
      }
    } finally{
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
  )}
    <div className={styles.cardContainer}>
      <Card>
        <div className={styles["login-container"]}>
          <div className={styles["div-1"]}>
            <h1>Ainda não possui cadastro?</h1>
            <Link className={styles["login-text"]} to={"/"}>
              Cadastre-se aqui
            </Link>
          </div>

          <div className={styles["div-2"]}>
            <img src={Logo} id={styles['logo_img']}/>
            <div className={styles['form-container']}>
            <h1>Faça Login</h1>
            <form onSubmit={handleSubmit}>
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
              <button
                className={styles["form-button"]}
                type="submit"
                disabled={loading || !formData.email || !formData.userpassword}
              >
                Fazer login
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
