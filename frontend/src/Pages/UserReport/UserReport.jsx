import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Header from "../../components/Header/Header.jsx";
import Footer from "../../components/Footer/Footer.jsx";
import MainCard from "../../components/MainCard/MainCard.jsx";
import Alert from "../../components/Alert/Alert.jsx";
import styles from "../UserReport/UserReport.module.css";
import api from "../../services/api.js";

export default function UserReport() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  }, []);

  const { id } = useParams();

  const [warning, setWarning] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [closed, setClosed] = useState(false);
  const [reports, setReports] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token || !user) {
      localStorage.clear();
      navigate("/login");
    }
  }, [token, user, navigate]);

  if (!token || !user) return null;

  useEffect(() => {
    const fetchReport = async (id) => {
      try {
        const reportResponse = await api.get(`/report/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setReports(reportResponse.data.report);

        const departmentsResponse = await api.get("/departments");
        setDepartments(departmentsResponse.data.setores);
      } catch (err) {
        if (err.response?.status === 403) {
          localStorage.clear();
          navigate("/login");
        }
        if (err.response?.data?.erro) {
          console.error(err.response.data.erro);
        }
      }
    };

    if (token && id) {
      fetchReport(id);
    }
  }, [token, id, navigate]);

  const handleFinishReport = async () => {
    setLoading(true);

    try {
      await api.put(
        `/finish-report/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccess(true);
      setClosed(true);
    } catch (err) {
      if (err.response?.status === 403) {
        localStorage.clear();
        navigate("/login");
      }
      const errMsg = err.response.data.erro;
      setError(true);
      setErrorMessage(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />

      {warning && (
        <Alert
          changeStatus={true}
          open={true}
          title={"Alerta"}
          message={
            "Tem certeza que deseja fechar esse chamado? (Não será possível reabri-lo)"
          }
          changeStatusMessage={"Fechar Chamado"}
          onClose={() => {
            setWarning(false);
          }}
          onChangeStatus={() => {
            handleFinishReport();
            setWarning(false);
          }}
        />
      )}

      {success && (
        <Alert
          open={true}
          title={"Sucesso"}
          message={"Chamado Fechado com sucesso!"}
          onClose={() => {
            setSuccess(false);
          }}
        />
      )}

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

      <div className={styles.main_container}>
        <MainCard>
          <h1>Abertura de Chamado Nº {id}</h1>
          <hr />
          <div className={styles.reportsContainer}>
            <div className={styles.reportContent}>
              <div className={styles.reportList}>
                {reports.map((report) => (
                  <ul key={report.id}>
                    <li>
                      <b>ID:</b> {report.id};
                    </li>

                    <li>
                      <b>Título:</b> {report.titulo};
                    </li>

                    <li>
                      <b>Descrição:</b> {report.descricao};
                    </li>

                    <li>
                      <b>Solicitante:</b> {report.usuario_nome};
                    </li>

                    <li>
                      <b>Setor:</b>{" "}
                      {departments.find((d) => d.id === report.setor_id)
                        ?.nome || "Setor não encontrado"}
                      ;
                    </li>

                    <li>
                      <b>Status:</b>{" "}
                      {report.chamado_status === 1 ? "Aberto" : "Fechado"};
                    </li>

                    <li>
                      <b>Criado em:</b>{" "}
                      {new Date(report.criado_em).toLocaleDateString("pt-BR")} -{" "}
                      {new Date(report.criado_em).toLocaleTimeString("pt-BR")};
                    </li>
                  </ul>
                ))}
              </div>
              {reports.map((report) =>
                report.chamado_status === 1 && !closed ? (
                  <div key={report.id} className={styles.buttonsContainer}>
                    <button
                      title={"Fechar chamado"}
                      onClick={() => {
                        setWarning(true);
                      }}
                      className={styles.buttons}
                      disabled={loading}
                    >
                      Fechar Chamado
                    </button>
                  </div>
                ) : null
              )}
            </div>
          </div>
          <Link to={"/home"} className={styles.linkBtn}>
            <button className={styles.returnBtn} disabled={loading}>
              {loading ? "Aguarde..." : "← Voltar"}
            </button>
          </Link>
        </MainCard>
      </div>
      <Footer />
    </>
  );
}
