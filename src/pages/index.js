import React from "react";
import clsx from "clsx";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import styles from "./index.module.css";
import HomepageFeatures from "../components/HomepageFeatures";
import HomepageSkipTarget from "../components/HomepageSkipTarget";

function HomepageHeader() {
  const { siteConfig } = useDocusaurusContext();
  return (
    <header className={clsx("hero hero--primary", styles.heroBanner)}>
      <div className={styles.headerBox}>
        <h1 className="hero__title">{siteConfig.title}</h1>
        <p className="hero__subtitle">{siteConfig.tagline}</p>
        <div className={styles.buttons}>
          <Link
            className={`button button--secondary button--lg ${styles.button}`}
            to="/docs/security-champion-rolle"
          >
            Bli Security Champion! 🦾
          </Link>
          <Link
            className={`button button--secondary button--lg ${styles.button}`}
            to="/docs/sikker-utvikling/"
          >
            Sikker utvikling i Nav IT
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  const { siteConfig } = useDocusaurusContext();
  const mainId = "homepage-main";
  return (
    <HomepageSkipTarget.Provider value={mainId}>
      <Layout description={siteConfig.tagline}>
        <main id={mainId} tabIndex={-1}>
          <HomepageHeader />
          <HomepageFeatures />
        </main>
      </Layout>
    </HomepageSkipTarget.Provider>
  );
}
