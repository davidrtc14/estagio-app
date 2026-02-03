import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header/Header.jsx";
import Footer from "../../components/Footer/Footer.jsx";
import MainCard from "../../components/MainCard/MainCard.jsx";
import Alert from "../../components/Alert/Alert.jsx";
import styles from "../../Pages/User/User.module.css";
import api from "../../services/api.js";
import Pfp from "../../assets/pfp.png";

export default function User() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  }, []);
  const fileInputRef = useRef(null);

  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [warning, setWarning] = useState(false);
  const [warningMessage, setWarningMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: user?.username || "",
    email: user?.email || "",
  });

  useEffect(() => {
    if (!token || !user) {
      localStorage.clear();
      navigate("/login");
    }
  }, [token, user, navigate]);

  if (!token || !user) return null;

  const [preview, setPreview] = useState(user.pfp_path ? user.pfp_path : Pfp);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const res = await api.put(`/register/${user.id}`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuccess(true);
      setSuccessMessage("Informações atualizadas com sucesso!");

      const updatedUser = res.data.user;
      localStorage.setItem("user", JSON.stringify(updatedUser));
    } catch (err) {
      if (err.response?.status === 403) {
        localStorage.clear();
        navigate("/login");
      }
      if (err.response?.data?.erro) {
        const errMsg = err.response.data.erro;
        setError(true);
        setErrorMessage(errMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (event) => {
    setLoading(true);

    const file = event.target.files[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));

    const formData = new FormData();
    formData.append("profile_photo", file);
    formData.append("id", user.id);

    try {
      const response = await api.post("/upload-pfp", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      const newPath = response.data.path;
      setPreview(newPath);

      const updatedUser = { ...user, pfp_path: response.data.path };
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setSuccess(true);
      setSuccessMessage("Foto de perfil atualizada com sucesso!");
    } catch (err) {
      if (err.response?.status === 403) {
        localStorage.clear();
        navigate("/login");
      }
      errMsg = `Erro ao enviar foto de perfil: ${err.response.data.error}`;
      setError(true);
      setErrorMessage(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleDivClick = () => {
    fileInputRef.current.click();
  };

  return (
    <>
      <Header />
      <div className={styles.container}>
        <MainCard>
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

          {success && (
            <Alert
              open={true}
              title={"Sucesso"}
              message={successMessage}
              onClose={() => {
                setSuccess(false);
                setSuccessMessage("");
              }}
            />
          )}

          {warning && (
            <Alert
              open={true}
              warning={true}
              title={"Alerta"}
              message={warningMessage}
              onClose={() => {
                setWarning(false);
                setWarningMessage("");
              }}
              onDisconnect={() => {
                localStorage.removeItem("user");
                localStorage.removeItem("token");
                setWarning(false);
                setWarningMessage("");
                navigate("/login");
              }}
            />
          )}

          <div className={styles.content}>
            <h1>Editar Informações</h1>
            <hr />

            <div className={styles.contentContainer}>
              <div className={styles.pfpContainer}>
                <div className={styles.pfp} onClick={handleDivClick}>
                  <img
                    src={preview}
                    alt="Foto de perfil"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: "50%",
                      cursor: "pointer",
                    }}
                  />
                </div>
                <span>Clique no seu avatar para alterar a foto de perfil</span>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  style={{ display: "none" }}
                  onChange={handleFileChange}
                  disabled={loading}
                />
              </div>

              <form onSubmit={handleSubmit}>
                <div className={styles.inputContainer}>
                  <label htmlFor="username">Nome:</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Digite seu nome"
                  />
                </div>

                <div className={styles.inputContainer}>
                  <label htmlFor="email">Email:</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Digite seu email"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!formData.username || !formData.email || loading}
                >
                  Enviar Alterações
                </button>
              </form>
            </div>
          </div>
          <div className={styles.exitBtnDiv}>
            <button
              className={styles.exitBtn}
              title="Sair do seu usuário"
              onClick={() => {
                setWarning(true);
                setWarningMessage("Tem certeza que deseja desconectar?");
              }}
            >
              Sair
            </button>
          </div>
        </MainCard>
      </div>
      <Footer />
    </>
  );
}
