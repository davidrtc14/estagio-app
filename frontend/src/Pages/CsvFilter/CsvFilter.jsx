import React, { useState, useEffect, useMemo } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import api from "../../services/api.js";
import styles from "./CsvFilter.module.css";
import MainCard from "../../components/MainCard/MainCard.jsx";
import Footer from "../../components/Footer/Footer.jsx";
import Card from "../../components/ItemCard/ItemCard.jsx";
import Alert from "../../components/Alert/Alert.jsx";
import Header from "../../components/Header/Header.jsx";

export default function CsvFilter() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  }, []);

  const [selectedFile, setSelectedFile] = useState(null);
  const [tempFilename, setTempFilename] = useState("");
  const [allColumns, setAllColumns] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (!token || !user) {
      localStorage.clear();
      navigate("/login");
    }
  }, [token, user, navigate]);

  if (!token || !user) return null;

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (file && file.type === "text/csv") {
      setSelectedFile(file);
      setError(null);
      setAllColumns([]);
      setSelectedColumns([]);
      setTempFilename("");
    } else {
      setError(true);
      setErrorMessage("Por favor, selecione um arquivo válido no formato .csv");
      setSelectedFile(null);
    }
  };

  const handleUploadAndGetColumns = async () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("csvfile", selectedFile);
    try {
      setLoading(true);
      setError(null);
      const response = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setAllColumns(response.data.colunas);
      setTempFilename(response.data.tempFilename);
    } catch (err) {
      if (err.response?.status === 403) {
        localStorage.clear();
        navigate("/login");
      }
      setError(true);
      const errMsg = `Erro ao processar o arquivo: ${err.response?.data?.erro}`;
      setErrorMessage(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckboxChange = (event) => {
    const { name, checked } = event.target;
    if (checked) {
      setSelectedColumns((prev) => [...prev, name]);
    } else {
      setSelectedColumns((prev) => prev.filter((col) => col !== name));
    }
  };

  const handleDownload = async () => {
    if (selectedColumns.length === 0) {
      setError(true);
      setErrorMessage("Por favor, selecione ao menos uma coluna.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await api.post(
        "/filter-download",
        {
          tempFilename: tempFilename,
          colunasSelecionadas: selectedColumns,
        },
        {
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `filtrado-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setSuccess(true);
      setSuccessMessage("Arquivo filtrado baixado com sucesso!");
    } catch (err) {
      if (err.response?.status === 403) {
        localStorage.clear();
        navigate("/login");
      }
      setError(true);
      setErrorMessage("Erro ao gerar o arquivo para download.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className={styles["container"]}>
        <MainCard>
          <Card>
            <div className={styles["content"]}>
              <h1>Filtro de Arquivos CSV</h1>

              <div className={styles["first-step"]}>
                <h2>1. Envie seu arquivo</h2>
                <input type="file" accept=".csv" onChange={handleFileChange} />
                <button
                  onClick={handleUploadAndGetColumns}
                  disabled={!selectedFile || loading}
                  className={styles["button"]}
                  title="Anexe um arquivo CSV"
                >
                  {loading && allColumns.length === 0
                    ? "Analisando..."
                    : "Analisar Colunas"}
                </button>
              </div>

              {allColumns.length > 0 && (
                <div className={styles["columns-container"]}>
                  <h2>2. Selecione as Colunas</h2>
                  <div className={styles["columns-list"]}>
                    {allColumns.map((column) => (
                      <div key={column} className={styles["checkbox-item"]}>
                        <input
                          type="checkbox"
                          id={column}
                          name={column}
                          onChange={handleCheckboxChange}
                          checked={selectedColumns.includes(column)}
                        />
                        <label htmlFor={column}>{column}</label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {allColumns.length > 0 && (
                <div className={styles["third-step"]}>
                  <h2>3. Gere o Arquivo Filtrado</h2>
                  <button
                    onClick={handleDownload}
                    disabled={selectedColumns.length === 0 || loading}
                    className={styles["button"]}
                  >
                    {loading && selectedColumns.length > 0
                      ? "Gerando..."
                      : "Baixar CSV Filtrado"}
                  </button>
                </div>
              )}

              {error && (
                <Alert
                  open={true}
                  title={"Erro"}
                  message={errorMessage}
                  onClose={() => {
                    setError(null);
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
                    setSuccess(null);
                    setSuccessMessage("");
                  }}
                />
              )}
            </div>
          </Card>
        </MainCard>
      </div>
      <Footer />
    </>
  );
}
