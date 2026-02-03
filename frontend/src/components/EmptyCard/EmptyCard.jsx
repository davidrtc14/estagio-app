import React from "react";
import { Link } from "react-router-dom";
import Card from "../ItemCard/ItemCard";
import styles from "../EmptyCard/EmptyCard.module.css";

export default function EmptyCard() {
    return (
        <>
                <div className={styles['container']}>
                    <Card>
                        <div className={styles['content']}>
                            <h1>Sem notificações</h1>
                            <div className={styles['buttons-container']}>
                                <Link to={'/report'}><button className={styles['buttons']}>Abrir Chamado</button></Link>
                                <Link to={'/request'}><button className={styles['buttons']}>Transferir Documento</button></Link>
                                <Link to={'/filter'}><button className={styles['buttons']}>Filtrar CSV</button></Link>
                            </div>
                        </div>
                    </Card>
                </div>
        </>
    );
}