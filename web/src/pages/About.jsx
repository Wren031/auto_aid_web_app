import React from "react";

export default function About() {
  return (
    <div style={styles.page}>
      {/* HEADER */}
      <header style={styles.header}>
        <h1 style={styles.title}>About</h1>
        <p style={styles.subtitle}>
          Vehicle Service Management System
        </p>
      </header>

      {/* CONTENT */}
      <div style={styles.grid}>
        <section style={styles.card}>
          <h2 style={styles.cardTitle}>System Overview</h2>
          <p style={styles.text}>
            The Vehicle Service Management System is a centralized platform
            designed to manage vehicle service transactions efficiently. It
            enables administrators to monitor operations, mechanics to manage
            service tasks, and users to track their service requests in
            real-time.
          </p>
        </section>

        <section style={styles.card}>
          <h2 style={styles.cardTitle}>Core Features</h2>
          <ul style={styles.list}>
            <li>Transaction and job tracking</li>
            <li>Mechanic assignment and availability monitoring</li>
            <li>Analytics, reports, and performance insights</li>
            <li>Role-based access control</li>
            <li>Secure data handling</li>
          </ul>
        </section>

        <section style={styles.card}>
          <h2 style={styles.cardTitle}>Purpose & Goals</h2>
          <p style={styles.text}>
            This system aims to reduce manual processes, improve service
            turnaround time, and enhance operational transparency. By leveraging
            real-time data and reporting, decision-makers can optimize workflow
            efficiency and service quality.
          </p>
        </section>

        <section style={styles.card}>
          <h2 style={styles.cardTitle}>Technology Stack</h2>
          <p style={styles.text}>
            The platform is built using modern web technologies to ensure
            performance, scalability, and maintainability.
          </p>
          <ul style={styles.list}>
            <li>Frontend: React</li>
            <li>Backend: REST API</li>
            <li>Database: Relational / NoSQL</li>
            <li>Authentication: Token-based security</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

/* STYLES */

const styles = {
  page: {
    padding: 24,
    background: "#fff",
    fontFamily: "Inter, system-ui",
  },

  header: {
    marginBottom: 32,
  },

  title: {
    fontSize: 26,
    fontWeight: 600,
  },

  subtitle: {
    marginTop: 6,
    color: "#64748b",
    fontSize: 14,
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: 24,
  },

  card: {
    background: "#ffffff",
    borderRadius: 14,
    padding: 22,
    boxShadow: "0 6px 20px rgba(0,0,0,.06)",
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: 600,
    marginBottom: 10,
  },

  text: {
    color: "#475569",
    lineHeight: 1.65,
    fontSize: 14,
  },

  list: {
    marginTop: 8,
    paddingLeft: 18,
    color: "#475569",
    fontSize: 14,
    lineHeight: 1.8,
  },
};
