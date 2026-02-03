import React from "react";
import styles from "../Alert/Alert.module.css";

export default function ErrorAlert({
  changeStatus,
  open,
  warning,
  title,
  message,
  changeStatusMessage,
  onClose,
  onDisconnect,
  onChangeStatus
}) {
  
  if (!open) return null;

  return (
    <>
      <div className={styles.divContainer}>
        <div className={styles.mainDiv}>
          <div className={styles.titleDiv}>
            <h1>{title}</h1>
          </div>

          <div className={styles.contentDiv}>
            <p>{message}</p>
          </div>

          <div>
            {warning && (
              <button
                title="Desconectar usuário"
                className={styles.closeButton}
                onClick={onDisconnect}
              >
                Sair
              </button>
            )}

            {changeStatus && (
              <button
                title="Mudar Status"
                className={styles.closeButton}
                onClick={onChangeStatus}
              >
                {changeStatusMessage}
              </button>
            )}

            <button
              title="Fechar Aviso"
              className={styles.closeButton}
              onClick={onClose}
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
