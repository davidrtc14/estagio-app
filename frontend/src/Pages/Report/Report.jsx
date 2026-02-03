import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header/Header.jsx";
import Footer from "../../components/Footer/Footer.jsx";
import MainCard from "../../components/MainCard/MainCard.jsx";
import Card from "../../components/ItemCard/ItemCard.jsx";
import Alert from "../../components/Alert/Alert.jsx";
import styles from "../Report/Report.module.css";
import api from "../../services/api.js";

export default function Report() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  }, []);

  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    titulo: "",
    descricao: "",
    usuario_nome: user?.username,
    usuario_id: user?.id,
    setor_id: user?.setor_id,
  });

  useEffect(() => {
    if (!token || !user) {
      localStorage.clear();
      navigate("/login");
    }
  }, [token, user, navigate]);

  if (!token || !user) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      await api.post("/report", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setFormData({ titulo: "", descricao: "" });
      setSuccess(true);
      setSuccessMessage("Chamado enviado com sucesso!");
    } catch (err) {
      if (err.response?.status === 403) {
        localStorage.clear();
        navigate("/login");
      }
      if (err.response?.data?.erro) {
        const errMsg = `Erro ao abrir chamado: ${err.response.data.erro}`;
        setError(true);
        setErrorMessage(errMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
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
            navigate("/home");
          }}
        />
      )}
      <div className={styles.container}>
        <MainCard>
          <Card>
            <div className={styles.content}>
              <h1>Abrir Chamado</h1>
              <hr />

              <form onSubmit={handleSubmit}>
                <div className={styles.report}>
                  <div className={styles.reportInput}>
                    <input
                      type="text"
                      name="titulo"
                      value={formData.titulo}
                      onChange={handleChange}
                      placeholder="Título:"
                    />
                    <br />
                  </div>
                  <div className={styles.reportInput}>
                    <input
                      type="text"
                      name="descricao"
                      value={formData.descricao}
                      onChange={handleChange}
                      placeholder="Descrição:"
                    />
                    <br />
                  </div>
                  <button
                    className={styles.button}
                    type="submit"
                    disabled={
                      !formData.titulo || !formData.descricao || loading
                    }
                  >
                    Enviar Chamado
                  </button>
                </div>
              </form>
            </div>
          </Card>
        </MainCard>
      </div>
      <Footer />
    </>
  );
}
