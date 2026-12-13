import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span>5C Hackathon</span>
        <a className={styles.link} href="mailto:hello@5chackathon.example">
          Contact
        </a>
        <a className={styles.link} href="#register">
          Code of conduct
        </a>
      </div>
    </footer>
  );
}
