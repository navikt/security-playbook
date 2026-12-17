import { useDoc } from "@docusaurus/plugin-content-docs/client";
import { useThemeConfig } from "@docusaurus/theme-common";

export const desktopTocId = "doc-table-of-contents";

export function useHasDesktopTocLinks() {
  const { frontMatter, toc } = useDoc();
  const { tableOfContents } = useThemeConfig();
  const minLevel =
    frontMatter.toc_min_heading_level ?? tableOfContents.minHeadingLevel;
  const maxLevel =
    frontMatter.toc_max_heading_level ?? tableOfContents.maxHeadingLevel;

  return (
    !frontMatter.hide_table_of_contents &&
    toc.some(({ level }) => level >= minLevel && level <= maxLevel)
  );
}
