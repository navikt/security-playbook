import React from "react";
import Link from "@docusaurus/Link";
import { useCurrentSidebarCategory } from "@docusaurus/plugin-content-docs/client";
import DocCardList from "@theme/DocCardList";
import Heading from "@theme/Heading";
import DocCardHeadingLevel from "./DocCardHeadingLevel";
import styles from "./SecureDevelopmentTopics.module.css";

export default function SecureDevelopmentTopics() {
  const { items } = useCurrentSidebarCategory();

  return (
    <>
      <nav aria-labelledby="topic-index-label" className={styles.topicIndex}>
        <p id="topic-index-label" className={styles.topicIndexLabel}>
          <strong>Hopp til tema</strong>
        </p>
        <ul className={styles.topicIndexLinks} role="list">
          {items.map(({ label, customProps: { overviewId } }) => (
            <li key={overviewId}>
              <Link to={`#${overviewId}`}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      {/* Docusaurus defaults card headings to H2; here the guides belong under H2 topics. */}
      <DocCardHeadingLevel.Provider value="h3">
        {items.map(({ customProps, label, description, items: guides }) => (
          <section
            key={customProps.overviewId}
            aria-labelledby={customProps.overviewId}
            className="margin-bottom--lg"
          >
            <Heading as="h2" id={customProps.overviewId} tabIndex={-1}>
              {label}
            </Heading>
            <p>{description}</p>
            <DocCardList items={guides} />
          </section>
        ))}
      </DocCardHeadingLevel.Provider>
    </>
  );
}
