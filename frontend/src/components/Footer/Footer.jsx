import React from "react";
import { Link } from "react-router-dom";
import styles from "../Footer/Footer.module.css";

export default function Footer() {
  return (
    <>
      <div className={styles.footerContainer}>
        <div className={styles.footerContent}>
          <div className={styles.footerLinks}>
            <ul>
              <h1>Links</h1>
              <li>
                <Link to={"/home"}>Home</Link>
              </li>
              <li>
                <Link to={"/report"}>Abrir Chamado</Link>
              </li>
              <li>
                <Link to={"/request"}>Solicitar Transferência</Link>
              </li>
              <li>
                <Link to={"/filter"}>Filtrar CSV</Link>
              </li>
            </ul>
          </div>

          <div className={styles.mainContent}>
            <h1>Agência de Regulação do Estado da Paraíba (ARPB)</h1>
            <a href="https://github.com/davidrtc14">Sistema desenvolvido por: David Ramalho Teixeira de Carvalho</a>

            <div className={styles.location}>
              <a href="https://www.google.com/maps/place/ARPB+-+Ag%C3%AAncia+de+Regula%C3%A7%C3%A3o+do+Estado+da+Para%C3%ADba/@-7.115505,-34.881515,17z/data=!3m1!4b1!4m6!3m5!1s0x7ace8074663246f:0xc70d97655b0c83d3!8m2!3d-7.1155103!4d-34.8789401!16s%2Fg%2F11clt9hd4r?entry=ttu&g_ep=EgoyMDI2MDExMy4wIKXMDSoASAFQAw%3D%3D">
                R. Dep. Odon Bezerra, 334 - Tambiá, João Pessoa - PB, 58020-500
              </a>
            </div>
          </div>

          <div className={styles.moreContent}>
            <h1>Contatos</h1>
            <ul>
              <li>
                Protocolo:<a href="mailto:protocolo@arpb.pb.gov.br"> protocolo@arpb.pb.gov.br</a> / (83) 3218-6687 /
                0800-2816644
              </li>

              <li>Ouvidoria: <a href="mailto:ouvidoria@arpb.pb.gov.br"> ouvidoria@arpb.pb.gov.br</a> / (83) 3218-6644</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
