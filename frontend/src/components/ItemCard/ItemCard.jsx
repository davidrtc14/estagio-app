import React from "react";
import styles from "../ItemCard/ItemCard.module.css";

export default function ItemCard({ children }) {
  const buttons = React.Children.toArray(children).filter(
    child => React.isValidElement(child) && child.type === 'button'
  );

  const otherChildren = React.Children.toArray(children).filter(
    child => !(React.isValidElement(child) && child.type === 'button')
  );

  return (
    <div className={styles['container']}>
      <div className={styles['item-card']}>
        <div className={styles.content}>
          {otherChildren}
          {buttons.length > 0 && (
            <div className={styles.buttons}>
              {buttons}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
