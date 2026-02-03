import React, { useState, useEffect, useMemo } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Header from "../../components/Header/Header.jsx";
import Footer from "../../components/Footer/Footer.jsx";
import MainCard from "../../components/MainCard/MainCard.jsx";
import Alert from "../../components/Alert/Alert.jsx";
import styles from "../Request/Request.module.css";
import api from "../../services/api.js";

export default function Request() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  }, []);

  const [departments, setDepartments] = useState([]);
  const [setorRemetente, setSetorRemetente] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [formData, setFormData] = useState({
    nome_documento: "",
    descricao: "",
    quantidade: "",
    setor_remetente_id: "",
    setor_destinatario_id: "",
    requerente_id: user?.id,
    observacoes: "",
  });

  useEffect(() => {
    if (!token || !user) {
      localStorage.clear();
      navigate("/login");
    }
  }, [token, user, navigate]);

  if (!token || !user) return null;

  useEffect(() => {
    async function fetchDepartments() {
      try {
        const { data } = await api.get("/departments");
        setDepartments(data.setores);

        const { data: remetenteData } = await api.get(
          `/departments/${user.setor_id}`
        );
        setSetorRemetente(remetenteData.setor);

        setFormData((prev) => ({
          ...prev,
          setor_remetente_id: remetenteData.setor.id,
        }));
      } catch (err) {
        if (err.response?.status === 403) {
          localStorage.clear();
          navigate("/login");
        }
        console.error("Erro ao buscar setores", err.message);
      }
    }
    fetchDepartments();
  }, [user?.setor_id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      await api.post("/request", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setFormData((prev) => ({
        ...prev,
        nome_documento: "",
        descricao: "",
        quantidade: "",
        setor_destinatario_id: "",
        observacoes: "",
      }));

      setSuccess(true);
      setSuccessMessage(
        "Solicitação de transferência documental enviada com êxito"
      );
    } catch (err) {
      if (err.response?.status === 403) {
        localStorage.clear();
        navigate("/login");
      }
      if (err.response?.data?.erro) {
        const errMsg = `Erro ao enviar transferência: ${err.response.data.erro}`;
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
          <div className={styles.content}>
            <h1>Transferência de Documentos</h1>
            <hr />
            <form onSubmit={handleSubmit}>
              <div className={styles.requestForm}>
                <div className={styles.requestInput}>
                  <label htmlFor="nome_documento">Nome:</label>
                  <input
                    type="text"
                    name="nome_documento"
                    value={formData.nome_documento}
                    onChange={handleChange}
                    placeholder="Digite o nome do documento"
                  />
                </div>

                <div className={styles.requestInput}>
                  <label htmlFor="descricao">Descrição:</label>
                  <input
                    type="text"
                    name="descricao"
                    value={formData.descricao}
                    onChange={handleChange}
                    placeholder="Digite a descrição do documento"
                  />
                </div>

                <div className={styles.requestInput}>
                  <label htmlFor="quantidade">Quantidade:</label>
                  <select
                    name="quantidade"
                    value={formData.quantidade}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        quantidade: +e.target.value,
                      }))
                    }
                  >
                    <option value="">Selecione a quantidade</option>
                    {[...Array(99).keys()].map((i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.requestInput}>
                  <label htmlFor="setor_remetente_id">Setor Remetente:</label>
                  {setorRemetente && (
                    <select
                      name="setor_remetente_id"
                      value={formData.setor_remetente_id}
                      onChange={handleChange}
                    >
                      <option key={setorRemetente.id} value={setorRemetente.id}>
                        {setorRemetente.nome}
                      </option>
                    </select>
                  )}
                </div>

                <div className={styles.requestInput}>
                  <label htmlFor="setor_destinatario_id">
                    Setor Destinatário:
                  </label>
                  <select
                    name="setor_destinatario_id"
                    value={formData.setor_destinatario_id}
                    onChange={handleChange}
                  >
                    <option value="">Selecione o Setor Destinatário</option>
                    {departments.map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.requestInput}>
                  <label htmlFor="observacoes">Observações:</label>
                  <input
                    type="text"
                    name="observacoes"
                    value={formData.observacoes}
                    onChange={handleChange}
                    placeholder="Digite as observações"
                  />
                </div>

                <button
                  type="submit"
                  title={
                    !formData.nome_documento ||
                    !formData.descricao ||
                    !formData.quantidade ||
                    !formData.setor_destinatario_id
                      ? "Preencha todas os campos corretamente"
                      : "Enviar sua solicitação"
                  }
                  disabled={
                    loading ||
                    !formData.nome_documento ||
                    !formData.descricao ||
                    !formData.quantidade ||
                    !formData.setor_destinatario_id
                  }
                >
                  Enviar Solicitação
                </button>
              </div>
            </form>
          </div>
        </MainCard>
      </div>
      <Footer />
    </>
  );
}
