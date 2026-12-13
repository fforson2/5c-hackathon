import styles from "./Hero.module.css";

export function Hero() {
  return (
    <header className={styles.hero}>
      <div className={styles.atmosphere} aria-hidden="true" />
      <div className={styles.inner}>
        <h1 className={styles.brand}>5C Hackathon</h1>
        <p className={styles.tagline}>
          Build together across the Claremont Colleges — one weekend, one
          shared floor, ideas from every campus.
        </p>
        <a className={styles.cta} href="#register">
          Register
        </a>
      </div>
    </header>
  );
}
