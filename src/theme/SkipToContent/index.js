import React, { useContext } from "react";
import Translate from "@docusaurus/Translate";
import OriginalSkipToContent from "@theme-original/SkipToContent";
import HomepageSkipTarget from "../../components/HomepageSkipTarget";
import styles from "./styles.module.css";

export default function SkipToContent(props) {
  const target = useContext(HomepageSkipTarget);

  if (!target) {
    return <OriginalSkipToContent {...props} />;
  }

  return (
    <a className={styles.skipLink} href={`#${target}`}>
      <Translate
        id="theme.common.skipToMainContent"
        description="The skip to content label used for accessibility, allowing to rapidly navigate to main content with keyboard tab/enter navigation"
      >
        Skip to main content
      </Translate>
    </a>
  );
}
