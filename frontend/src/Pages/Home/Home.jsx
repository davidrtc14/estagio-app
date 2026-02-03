import React, { useState, useEffect, useMemo } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer.jsx";
import MainCard from "../../components/MainCard/MainCard";
import ItemCard from "../../components/ItemCard/ItemCard";
import EmptyCard from "../../components/EmptyCard/EmptyCard";
import ReportRequest from "../../components/Report&Request/Report&Request.jsx";
import Alert from "../../components/Alert/Alert.jsx";
import styles from "../Home/Home.module.css";
import api from "../../services/api.js";
import filterIcon from "../../assets/filter.png";
import exitIcon from "../../assets/remove.png";

export default function Home() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  }, []);

  const setorId = user?.setor_id;

  const [reports, setReports] = useState([]);
  const [allReports, setAllReports] = useState([]);
  const [requests, setRequests] = useState([]);
  const [filtredReports, setFiltredReports] = useState([]);
  const [filtredRequests, setFiltredRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openFilter, setOpenFilter] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState({
    tipo: "",
    setor_id: setorId && setorId !== 12 ? String(setorId) : "",
    chamado_status: "",
    usuario_id: setorId && setorId !== 12 ? String(user.id) : "",
    criado_em: "",
  });

  useEffect(() => {
    if (!token || !user) {
      localStorage.clear();
      navigate("/login");
    }
  }, [token, user, navigate]);

  if (!token || !user) return null;

  const activeReports = reports.filter((r) => r.chamado_status === 1);
  const activeAllReports = allReports.filter((r) => r.chamado_status === 1);
  const activeRequests = requests.filter((r) => r.solicitacao_status === 1);

  useEffect(() => {
    if (!setorId || !user?.id) return;

    const headers = { Authorization: `Bearer ${token}` };

    let isMounted = true;

    async function fetchInitialData() {
      const results = await Promise.allSettled([
        api.get("/users", { headers }), 
        api.get("/departments", { headers }), 
        api.get(`/user-reports/${user.id}`, { headers }), 
        api.get(`/requests/${setorId}`, { headers }), 
        api.get("/reports", { headers }), 
      ]);

      if (!isMounted) return;

      const forbiddenError = results.find((result) => {
        if (result.status === "rejected") {
          const erro = result.reason;

          return erro.response?.status === 403 || erro.status === 403;
        }

        return false;
      });

      if (forbiddenError) {
        console.warn("Sessão expirada (403). Redirecionando...");
        localStorage.clear();
        navigate("/login");
        return;
      }

      const [usersRes, departmentsRes, reportsRes, requestsRes, allReportsRes] =
        results;

      if (usersRes.status === "fulfilled") {
        setUsers(usersRes.value.data.users);
      } else {
        console.error("Erro users:", usersRes.reason);
      }

      if (departmentsRes.status === "fulfilled") {
        setDepartments(departmentsRes.value.data.setores);
      } else {
        console.error("Erro departments:", departmentsRes.reason);
      }

      if (reportsRes.status === "fulfilled") {
        setReports(reportsRes.value.data.reports);
      } else {
        console.error("Erro user-reports:", reportsRes.reason);
      }

      if (requestsRes.status === "fulfilled") {
        setRequests(requestsRes.value.data.requests);
      } else {
        console.error("Erro requests:", requestsRes.reason);
      }

      if (allReportsRes.status === "fulfilled") {
        setAllReports(allReportsRes.value.data.reports);
      } else {
        console.error("Erro all reports:", allReportsRes.reason);
      }
    }

    async function refreshReports() {
      try {
        const [userReports, allReports] = await Promise.all([
          api.get(`/user-reports/${user.id}`, { headers }),
          api.get("/reports", { headers }),
        ]);

        if (!isMounted) return;

        setReports(userReports.data.reports);
        setAllReports(allReports.data.reports);
      } catch (err) {
        if (err.response?.status === 403) {
          navigate("/login");
          localStorage.clear();
        }
        console.error("Erro ao atualizar chamados:", err.response?.data?.erro);
      }
    }

    fetchInitialData();

    const source = new EventSource("/api/stream", { withCredentials: true });

    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.tipo === "novo_chamado") {
          refreshReports();
        }
      } catch (err) {
        if (err.response?.status === 403) {
          navigate("/login");
          localStorage.clear();
        }
        console.error("Erro no SSE:", err);
      }
    };

    return () => {
      isMounted = false;
      source.close();
    };
  }, [token, setorId, user, user?.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFilterSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      if (formData.tipo === "0") {
        if (
          !formData.setor_id &&
          !formData.chamado_status &&
          !formData.usuario_id &&
          !formData.criado_em
        ) {
          const filterResponse = await api.get("/reports", {
            headers: { Authorization: `Bearer ${token}` },
          });

          setFiltredReports(filterResponse.data.reports);
        } else {
          const filterResponse = await api.get(
            `/filtred-reports?setor_id=${formData.setor_id}&chamado_status=${formData.chamado_status}&usuario_id=${formData.usuario_id}&criado_em=${formData.criado_em}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );

          setFiltredReports(filterResponse.data.reports);
        }
      }

      if (formData.tipo === "1") {
        if (
          !formData.setor_id &&
          !formData.chamado_status &&
          !formData.usuario_id &&
          !formData.criado_em
        ) {
          const filterResponse = await api.get("/requests", {
            headers: { Authorization: `Bearer ${token}` },
          });
          setFiltredRequests(filterResponse.data.requests);
        } else {
          const filterResponse = await api.get(
            `/filtred-requests?setor_id=${formData.setor_id}&solicitacao_status=${formData.chamado_status}&requerente_id=${formData.usuario_id}&criado_em=${formData.criado_em}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );

          setFiltredRequests(filterResponse.data.requests);
        }
      }
    } catch (err) {
      if (err.response?.status === 403) {
        navigate("/login");
        localStorage.clear();
      }

      if (err.response?.data?.erro) {
        const errMsg = `Erro ao filtrar dados: ${err.response.data.erro}`;
        setErrorMessage(errMsg);
        setError(true);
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

      <div className={styles.homeContainer}>
        <div className={styles.filterDiv}>
          <img
            src={filterIcon}
            title="Filtrar"
            onClick={() => setOpenFilter(!openFilter)}
            className={openFilter === true ? styles.hideItem : styles.filterImg}
          />
          {openFilter && (
            <div
              className={
                openFilter === true ? styles.filterContainer : styles.hideItem
              }
            >
              <div className={styles.filterTitle}>
                <h1>Filtros</h1>
                <div className={styles.filterExitBtn}>
                  <img
                    src={exitIcon}
                    onClick={() => setOpenFilter(!openFilter)}
                  />
                </div>
              </div>
              <div className={styles.filterContent}>
                <form onSubmit={handleFilterSubmit}>
                  <div className={styles.filterLabel}>
                    <label>Tipo:</label>
                    <select
                      name="tipo"
                      value={formData.tipo}
                      onChange={handleChange}
                    >
                      <option value="">Selecione o tipo</option>
                      <option value="0">Chamados</option>
                      <option value="1">Transferências</option>
                    </select>
                  </div>

                  <div className={styles.filterLabel}>
                    <label>Setor:</label>
                    <select
                      name="setor_id"
                      value={formData.setor_id}
                      onChange={handleChange}
                    >
                      {setorId === 12 ? (
                        <>
                          <option value="">Todos os setores</option>
                          {departments.map((department) => (
                            <option key={department.id} value={department.id}>
                              {department.nome}
                            </option>
                          ))}
                        </>
                      ) : (
                        <>
                          <option value={setorId}>
                            {departments.find((d) => d.id === setorId)?.nome ||
                              "Setor não encontrado"}
                          </option>
                        </>
                      )}
                    </select>
                  </div>

                  <div className={styles.filterLabel}>
                    <label>Status:</label>
                    <select
                      name="chamado_status"
                      value={formData.chamado_status}
                      onChange={handleChange}
                    >
                      <option value="">Todos os status</option>
                      <option value="1">Aberto</option>
                      <option value="0">Fechado</option>
                    </select>
                  </div>

                  <div className={styles.filterLabel}>
                    <label>Usuário:</label>
                    <select
                      name="usuario_id"
                      value={formData.usuario_id}
                      onChange={handleChange}
                    >
                      {setorId === 12 ? (
                        <>
                          <option value="">Selecione o usuário</option>
                          {users.map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.username}
                            </option>
                          ))}
                        </>
                      ) : (
                        <>
                          <option value="">Todos do setor</option>
                          <option value={user.id}>{user.username}</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div className={styles.filterLabel}>
                    <label>Data:</label>
                    <input
                      type="date"
                      name="criado_em"
                      value={formData.criado_em}
                      onChange={handleChange}
                    />
                  </div>
                  <div className={styles.buttonsDiv}>
                    <button
                      type="submit"
                      title={
                        !formData.tipo
                          ? "Selecione o tipo da filtragem"
                          : "Filtrar Dados"
                      }
                      disabled={!formData.tipo || loading}
                      className={styles.filterBtn}
                    >
                      {loading ? "Carregando..." : "Filtrar"}
                    </button>

                    <button
                      title={
                        filtredReports.length === 0 ||
                        filtredRequests.length === 0
                          ? "Aplique pelo menos um filtro para remove-lo"
                          : "Remover todos os filtros"
                      }
                      disabled={
                        (filtredReports.length === 0 &&
                          filtredRequests.length === 0) ||
                        loading
                      }
                      className={styles.filterBtn}
                      onClick={() => {
                        setFiltredReports([]);
                        setFiltredRequests([]);
                      }}
                    >
                      {loading ? "Carregando..." : "Remover filtros"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>

        <MainCard>
          <div className={styles.content}>
            <h1>Bem vindo(a), {user?.username || "Usuário"}</h1>
            <hr className={styles["horizontal-line"]} />

            {filtredReports.length > 0 ? (
              <>
                <h1>Chamados Filtrados</h1>
                <hr className={styles["horizontal-line"]} />

                {filtredReports.map((report) => (
                  <Link
                    key={report.id}
                    to={`/report/${report.id}`}
                    className={styles.linkBtn}
                  >
                    <ItemCard>
                      <ul>
                        <li>
                          <b>ID do chamado:</b> {report.id}
                        </li>
                        <li>
                          <b>Título:</b> {report.titulo}
                        </li>
                        <li>
                          <b>Descrição:</b> {report.descricao}
                        </li>
                        <li>
                          <b>Usuário:</b> {report.usuario_nome}
                        </li>
                        <li>
                          <b>Setor:</b>{" "}
                          {departments.find((d) => d.id === report.setor_id)
                            ?.nome || "Setor não encontrado"}
                        </li>
                        <li>
                          <b>Data e Horário:</b>{" "}
                          {new Date(report.criado_em).toLocaleDateString(
                            "pt-BR",
                          )}{" "}
                          -{" "}
                          {new Date(report.criado_em).toLocaleTimeString(
                            "pt-BR",
                          )}
                        </li>
                        <li>
                          <b>Status:</b>{" "}
                          {report.chamado_status === 1 ? "Aberto" : "Fechado"}
                        </li>
                      </ul>
                    </ItemCard>
                  </Link>
                ))}
              </>
            ) : filtredRequests.length > 0 ? (
              <>
                <h1>Transferências Filtradas</h1>
                <hr className={styles["horizontal-line"]} />

                {filtredRequests.map((request) => (
                  <Link
                    key={request.id}
                    to={`/request/${request.id}`}
                    className={styles.linkBtn}
                  >
                    <ItemCard>
                      <ul>
                        <li>
                          <b>ID da solicitação:</b> {request.id}
                        </li>
                        <li>
                          <b>Nome do documento:</b> {request.nome_documento}
                        </li>
                        <li>
                          <b>Descrição:</b> {request.descricao}
                        </li>
                        <li>
                          <b>Requerente:</b>{" "}
                          {users.find((u) => u.id === request.requerente_id)
                            ?.username || "Usuário não encontrado"}
                        </li>
                        <li>
                          <b>Setor Remetente:</b>
                          {departments.find(
                            (d) => d.id === request.setor_remetente_id,
                          )?.nome || "Setor não Encontrado"}
                        </li>
                        <li>
                          <b>Setor Destinatário:</b>
                          {departments.find(
                            (d) => d.id === request.setor_destinatario_id,
                          )?.nome || "Setor não Encontrado"}
                        </li>
                        <li>
                          <b>Data da solicitação:</b>
                          {new Date(request.criado_em).toLocaleDateString(
                            "pt-BR",
                          )}{" "}
                          -{" "}
                          {new Date(request.criado_em).toLocaleTimeString(
                            "pt-BR",
                          )}
                        </li>
                        <li>
                          <b>Status:</b>{" "}
                          {request.solicitacao_status === 1
                            ? "Enviado;"
                            : "Recebido;"}
                        </li>
                      </ul>
                    </ItemCard>
                  </Link>
                ))}
              </>
            ) : activeReports.length > 0 && activeRequests.length > 0 ? (
              <ReportRequest />
            ) : user.setor_id === 12 &&
              activeAllReports.length > 0 &&
              activeRequests.length > 0 ? (
              <ReportRequest />
            ) : user.setor_id === 12 && activeAllReports.length > 0 ? (
              <>
                <h1>Chamados</h1>
                <hr className={styles["horizontal-line"]} />

                {activeAllReports.map((report) => (
                  <Link
                    key={report.id}
                    to={`/report/${report.id}`}
                    className={styles.linkBtn}
                  >
                    <ItemCard>
                      <ul>
                        <li>
                          <b>ID do chamado:</b> {report.id}
                        </li>
                        <li>
                          <b>Título:</b> {report.titulo}
                        </li>
                        <li>
                          <b>Descrição:</b> {report.descricao}
                        </li>
                        <li>
                          <b>Usuário:</b> {report.usuario_nome}
                        </li>
                        <li>
                          <b>Setor:</b>{" "}
                          {departments.find((d) => d.id === report.setor_id)
                            ?.nome || "Setor não encontrado"}
                        </li>
                        <li>
                          <b>Data e Horário:</b>{" "}
                          {new Date(report.criado_em).toLocaleDateString(
                            "pt-BR",
                          )}{" "}
                          -{" "}
                          {new Date(report.criado_em).toLocaleTimeString(
                            "pt-BR",
                          )}
                        </li>
                        <li>
                          <b>Status:</b>{" "}
                          {report.chamado_status === 1 ? "Aberto" : "Fechado"}
                        </li>
                      </ul>
                    </ItemCard>
                  </Link>
                ))}
              </>
            ) : activeReports.length > 0 ? (
              <>
                <h1>Chamados</h1>
                <hr className={styles["horizontal-line"]} />

                {activeReports.map((report) => (
                  <Link
                    key={report.id}
                    to={`/report/${report.id}`}
                    className={styles.linkBtn}
                  >
                    <ItemCard>
                      <ul>
                        <li>
                          <b>ID do chamado:</b> {report.id}
                        </li>
                        <li>
                          <b>Título:</b> {report.titulo}
                        </li>
                        <li>
                          <b>Descrição:</b> {report.descricao}
                        </li>
                        <li>
                          <b>Usuário:</b> {report.usuario_nome}
                        </li>
                        <li>
                          <b>Setor:</b>{" "}
                          {departments.find((d) => d.id === report.setor_id)
                            ?.nome || "Setor não encontrado"}
                        </li>
                        <li>
                          <b>Data e Horário:</b>{" "}
                          {new Date(report.criado_em).toLocaleDateString(
                            "pt-BR",
                          )}{" "}
                          -{" "}
                          {new Date(report.criado_em).toLocaleTimeString(
                            "pt-BR",
                          )}
                        </li>
                        <li>
                          <b>Status:</b>{" "}
                          {report.chamado_status === 1 ? "Aberto" : "Fechado"}
                        </li>
                      </ul>
                    </ItemCard>
                  </Link>
                ))}
              </>
            ) : activeRequests.length > 0 ? (
              <>
                <h1>Solicitações de transferência de documentos</h1>
                <hr className={styles["horizontal-line"]} />

                {activeRequests.map((request) => (
                  <Link
                    key={request.id}
                    to={`/request/${request.id}`}
                    className={styles.linkBtn}
                  >
                    <ItemCard>
                      <ul>
                        <li>
                          <b>ID da solicitação:</b> {request.id}
                        </li>
                        <li>
                          <b>Nome do documento:</b> {request.nome_documento}
                        </li>
                        <li>
                          <b>Descrição:</b> {request.descricao}
                        </li>
                        <li>
                          <b>Requerente:</b>{" "}
                          {users.find((u) => u.id === request.requerente_id)
                            ?.username || "Usuário não encontrado"}
                        </li>
                        <li>
                          <b>Setor Remetente:</b>{" "}
                          {departments.find(
                            (d) => d.id === request.setor_remetente_id,
                          )?.nome || "Setor não Encontrado"}
                        </li>
                        <li>
                          <b>Setor Destinatário:</b>{" "}
                          {departments.find(
                            (d) => d.id === request.setor_destinatario_id,
                          )?.nome || "Setor não Encontrado"}
                        </li>
                        <li>
                          <b>Data da solicitação:</b>{" "}
                          {new Date(request.criado_em).toLocaleDateString(
                            "pt-BR",
                          )}{" "}
                          -{" "}
                          {new Date(request.criado_em).toLocaleTimeString(
                            "pt-BR",
                          )}
                        </li>
                        <li>
                          <b>Status:</b>{" "}
                          {request.solicitacao_status === 1
                            ? "Enviado;"
                            : "Recebido;"}
                        </li>
                      </ul>
                    </ItemCard>
                  </Link>
                ))}
              </>
            ) : (
              <EmptyCard />
            )}
          </div>
        </MainCard>
      </div>
      <Footer />
    </>
  );
}
