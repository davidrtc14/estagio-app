import React from "react";
import styles from "../MainCard/MainCard.module.css";

export default function CadForm({ children }) {
    return (
        <div className={styles['container']}>
            <div className={styles['card']}>
                {children}
            </div>
        </div>
    );
}