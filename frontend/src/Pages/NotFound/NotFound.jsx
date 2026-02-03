import React from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import styles from "../NotFound/NotFound.module.css";

export default function NotFound(){

    const navigate = useNavigate();
    
    return(
        <>
        <Header />
        <div className={styles.container}>
            <div className={styles.content}>
                <h1 className={styles.error}>404</h1>
                <p>Página não encontrada</p>
                <button onClick={() => {
                    navigate(-1) 
                }}>Voltar</button>
            </div>
        </div>
        <Footer />
        </>
    );
}