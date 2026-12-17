import React from "react";
import { translate } from "@docusaurus/Translate";
import OriginalDesktopToc from "@theme-original/DocItem/TOC/Desktop";
import { desktopTocId, useHasDesktopTocLinks } from "../../tocShortcut";
import styles from "../../tocShortcut.module.css";

export default function DocItemTOCDesktop(props) {
  const hasTocLinks = useHasDesktopTocLinks();
  const toc = <OriginalDesktopToc {...props} />;

  // Keep the upstream column even when TOC heading filters leave it empty.
  if (!hasTocLinks) {
    return toc;
  }

  return (
    <nav
      className={styles.target}
      id={desktopTocId}
      tabIndex={-1}
      aria-label={translate({
        id: "playbook.docs.tableOfContents",
        message: "Table of contents",
      })}
    >
      {toc}
    </nav>
  );
}
