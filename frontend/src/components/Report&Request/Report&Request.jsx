import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "../Report&Request/Report&Request.module.css";
import ItemCard from "../ItemCard/ItemCard.jsx";
import api from "../../services/api.js";

export default function ReportRequest() {
  const [reports, setReports] = useState([]);
  const [allReports, setAllReports] = useState([]);
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));
  const setorId = user.setor_id;

  const activeReports = reports.filter((r) => r.chamado_status === 1);
  const activeAllReports = allReports.filter((r) => r.chamado_status === 1);
  const activeRequests = requests.filter((r) => r.solicitacao_status === 1);

  const reportsToRender = setorId === 12 ? activeAllReports : activeReports;

  useEffect(() => {
    if (!token || !setorId) return;

    async function fetchHomeData() {
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const results = await Promise.allSettled([
        api.get(`/reports/${setorId}`, config), 
        api.get("/users", config), 
        api.get(`/reports`, config), 
        api.get(`/requests/${setorId}`, config), 
        api.get("/departments"), 
      ]);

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

      const [
        reportsResult,
        usersResult,
        allReportsResult,
        requestsResult,
        departmentsResult,
      ] = results;

      if (reportsResult.status === "fulfilled") {
        setReports(reportsResult.value.data.report);
      } else {
        console.error("Erro em Reports:", reportsResult.reason.message);
      }

      if (usersResult.status === "fulfilled") {
        setUsers(usersResult.value.data.users);
      } else {
        console.error("Erro em Users:", usersResult.reason.message);
      }

      if (allReportsResult.status === "fulfilled") {
        setAllReports(allReportsResult.value.data.reports);
      } else {
        console.error("Erro em All Reports:", allReportsResult.reason.message);
      }

      if (requestsResult.status === "fulfilled") {
        setRequests(requestsResult.value.data.requests);
      } else {
        console.error("Erro em Requests:", requestsResult.reason.message);
      }

      if (departmentsResult.status === "fulfilled") {
        setDepartments(departmentsResult.value.data.setores);
      } else {
        console.error("Erro em Departments:", departmentsResult.reason.message);
      }
    }

    fetchHomeData();

    const source = new EventSource("/api/stream", { withCredentials: true });

    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.tipo === "novo_chamado") {
          console.log("Novo chamado detectado via SSE");
          fetchHomeData();
        }
      } catch (error) {
        console.error("Erro ao processar SSE:", error);
      }
    };

    source.onerror = (err) => {
      console.error("Erro na conexão SSE:", err);
    };

    return () => {
      source.close();
    };
  }, [token, setorId]);

  return (
    <>
      <div className={styles.mainCardContainer}>
        <div className={styles.reportsDiv}>
          <h1>Chamados</h1>
          <hr className={styles["horizontal-line"]} />
          {reportsToRender.map((report) => (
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
                    {departments.find((d) => d.id === report.setor_id)?.nome ||
                      "Setor não encontrado"}
                  </li>
                  <li>
                    <b>Data e Horário:</b>{" "}
                    {new Date(report.criado_em).toLocaleDateString("pt-BR")} -{" "}
                    {new Date(report.criado_em).toLocaleTimeString("pt-BR")}
                  </li>
                  <li>
                    <b>Status:</b>{" "}
                    {report.chamado_status === 1 ? "Aberto" : "Fechado"}
                  </li>
                </ul>
              </ItemCard>
            </Link>
          ))}
        </div>

        <div className={styles.requestsDiv}>
          <h1>Transf. Documental</h1>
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
                    {new Date(request.criado_em).toLocaleDateString("pt-BR")} -{" "}
                    {new Date(request.criado_em).toLocaleTimeString("pt-BR")}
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
        </div>
      </div>
    </>
  );
}
