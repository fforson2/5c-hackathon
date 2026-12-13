import styles from "./Details.module.css";

export function Details() {
  return (
    <section className={styles.section} aria-labelledby="details-heading">
      <div className={styles.inner}>
        <h2 id="details-heading" className={styles.title}>
          The weekend
        </h2>
        <dl className={styles.list}>
          <div className={styles.row}>
            <dt>When</dt>
            <dd>Placeholder date — update before you publish</dd>
          </div>
          <div className={styles.row}>
            <dt>Where</dt>
            <dd>Placeholder venue on the Claremont Colleges campus</dd>
          </div>
          <div className={styles.row}>
            <dt>What</dt>
            <dd>
              A student-run hackathon for builders across Pomona, Scripps,
              CMC, Harvey Mudd, and Pitzer.
            </dd>
          </div>
        </dl>
        <p className={styles.note}>
          Swap the when/where lines for your real details when they lock in.
        </p>
      </div>
    </section>
  );
}
