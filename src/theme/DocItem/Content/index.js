import React from "react";
import clsx from "clsx";
import Translate from "@docusaurus/Translate";
import { useWindowSize } from "@docusaurus/theme-common";
import OriginalContent from "@theme-original/DocItem/Content";
import skipLinkStyles from "../../SkipToContent/styles.module.css";
import { desktopTocId, useHasDesktopTocLinks } from "../tocShortcut";
import styles from "../tocShortcut.module.css";

export default function DocItemContent(props) {
  const windowSize = useWindowSize();
  const hasTocLinks = useHasDesktopTocLinks();
  const showShortcut =
    hasTocLinks && (windowSize === "desktop" || windowSize === "ssr");

  return (
    <>
      {showShortcut && (
        <a
          className={clsx(skipLinkStyles.skipLink, styles.shortcut)}
          href={`#${desktopTocId}`}
        >
          <Translate id="playbook.docs.skipToTableOfContents">
            Jump to table of contents
          </Translate>
        </a>
      )}
      <OriginalContent {...props} />
    </>
  );
}
