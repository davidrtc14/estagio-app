import React, { useState, useEffect, useMemo } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import Header from "../../components/Header/Header.jsx";
import Footer from "../../components/Footer/Footer.jsx";
import MainCard from "../../components/MainCard/MainCard.jsx";
import Alert from "../../components/Alert/Alert.jsx";
import styles from "../UserRequest/UserRequest.module.css";
import api from "../../services/api.js";

export default function UserRequest() {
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

  const [request, setRequest] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [warning, setWarning] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token || !user) {
      localStorage.clear();
      navigate("/login");
    }
  }, [token, user, navigate]);

  if (!token || !user) return null;

  const apiURL = "/api/requests";

  useEffect(() => {
    const fetchRequestData = async () => {
      try {
        const requestResponse = await api.get(`/request/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRequest(requestResponse.data.request);

        const departmentsResponse = await api.get("/departments");
        setDepartments(departmentsResponse.data.setores);

        const usersResponse = await api.get("/users", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setUsers(usersResponse.data.users);
      } catch (err) {
        if (err.response?.status === 403) {
          localStorage.clear();
          navigate("/login");
        }
        console.log("Erro ao buscar solicitação", err.message);
        if (err.response?.data?.erro) {
          console.error(err.response.data.erro);
        }
      }
    };

    if (token && id) {
      fetchRequestData();
    }
  }, [token, id, navigate]);

  const handleFinishRequest = async () => {
    setLoading(true);

    try {
      await api.put(
        `/finish-request/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccess(true);
    } catch (err) {
      if (err.response?.status === 403) {
        localStorage.clear();
        navigate("/login");
      }
      const errMsg = err.response?.data?.erro;
      setError(true);
      setErrorMessage(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleTimeOut = () => {
    setTimeout(() => {
      setLoading(false);
    }, 3000);
  };

  const verifyError = (err) => {
    if (err.response?.status === 403) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login");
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
            "Deseja alterar o status da transferência? (Não é possível alterar novamente)"
          }
          changeStatusMessage={"Alterar Status"}
          onChangeStatus={() => {
            handleFinishRequest();
            setWarning(false);
          }}
          onClose={() => setWarning(false)}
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

      {success && (
        <Alert
          open={true}
          title={"Sucesso"}
          message={"Status da transferência alterado com sucesso!"}
          onClose={() => {
            setSuccess(false);
            navigate("/home");
          }}
        />
      )}

      <div className={styles.mainContainer}>
        <MainCard>
          <h1>Solicitação de Transferência Nº {id}</h1>
          <hr />
          <div className={styles.requestContent}>
            <div className={styles.requestContainer}>
              <div className={styles.requestList}>
                {
                  <ul>
                    <li>
                      <b>ID:</b> {request.id};
                    </li>

                    <li>
                      <b>Nome do Documento:</b> {request.nome_documento};
                    </li>

                    <li>
                      <b>Descrição:</b> {request.descricao};
                    </li>

                    <li>
                      <b>Quantidade Doc.</b> {request.quantidade};
                    </li>

                    <li>
                      <b>Setor Remetente:</b>{" "}
                      {departments.find(
                        (d) => d.id === request.setor_remetente_id
                      )?.nome || "Setor não Encontrado"}
                      ;
                    </li>

                    <li>
                      <b>Setor Destinatário:</b>{" "}
                      {departments.find(
                        (d) => d.id === request.setor_destinatario_id
                      )?.nome || "Setor não Encontrado"}
                      ;
                    </li>

                    <li>
                      <b>Requerente: </b>
                      {users.find((u) => u.id === request.requerente_id)
                        ?.username || "Usuário não encontrado"}
                      ;
                    </li>

                    <li>
                      <b>Observações:</b> {request.observacoes};
                    </li>

                    <li>
                      <b>Status:</b>{" "}
                      {request.solicitacao_status === 1
                        ? "Enviado;"
                        : "Recebido;"}
                    </li>

                    <li>
                      <b>Data Solicitação:</b>
                      {new Date(request.criado_em).toLocaleDateString(
                        "pt-BR"
                      )}{" "}
                      -{" "}
                      {new Date(request.criado_em).toLocaleTimeString("pt-BR")};
                    </li>
                  </ul>
                }
              </div>
              <div className={styles.buttonsContainer}>
                {request.solicitacao_status === 1 &&
                Number(request.setor_remetente_id) !== Number(user.setor_id) ? (
                  <button
                    className={styles.buttons}
                    onClick={() => {
                      setWarning(true);
                    }}
                    disabled={loading}
                  >
                    Alterar Status
                  </button>
                ) : null}

                <a
                  href={`${apiURL}/${request.id}/pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setLoading(true);
                    handleTimeOut();
                  }}
                >
                  <button className={styles.buttons} disabled={loading}>
                    {loading ? "Aguarde..." : "Gerar PDF"}
                  </button>
                </a>

                <a
                  href={`${apiURL}/${request.id}/docx`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setLoading(true);
                    handleTimeOut();
                  }}
                >
                  <button className={styles.buttons} disabled={loading}>
                    {loading ? "Aguarde..." : "Gerar DOCX"}
                  </button>
                </a>
              </div>
            </div>
          </div>
          <Link to={"/home"}>
            <button className={styles.returnBtn}>← Voltar</button>
          </Link>
        </MainCard>
      </div>
      <Footer />
    </>
  );
}
