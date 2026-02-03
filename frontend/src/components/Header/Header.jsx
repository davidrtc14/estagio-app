import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "../Header/Header.module.css";
import Logo from "../../assets/arpb_logo_branca.png";
import Pfp from "../../assets/pfp.png";
import api from "../../services/api.js";

export default function Header() {
  const user = JSON.parse(localStorage.getItem("user"));

  const [preview, setPreview] = useState(user.pfp_path ? user.pfp_path : Pfp);

  const [setorInfo, setSetorInfo] = useState({});

  useEffect(() => {
    async function fetchSetores() {
      try {
        const response = await api.get(`/departments/${user.setor_id}`);
        setSetorInfo(response.data.setor);
      } catch (err) {
        console.error(err.message);
      }
    }
    fetchSetores();
  }, []);

  return (
    <div className={styles["header-container"]}>
      <div className={styles["header-content"]}>
        <Link to={"/home"}>
          <img src={Logo} />
        </Link>
        <Link to={"/report"} className={styles["link"]}>
          <h1>Abrir Chamado</h1>
        </Link>
        <Link to={"/request"} className={styles["link"]}>
          <h1>Transfererir Documento</h1>
        </Link>
        <Link to={"/filter"} className={styles["link"]}>
          <h1>Filtrar CSV</h1>
        </Link>
      </div>

      <Link to={"/user"} className={styles["link"]}>
        <div className={styles["user-container"]}>
          <div className={styles["user-content"]}>
            <div className={styles["user-pfp"]}>
              <img src={preview} />
            </div>

            <div className={styles["user-info"]}>
              <h1>{user?.username || "Usuário"}</h1>
              <p>{setorInfo.nome}</p>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
