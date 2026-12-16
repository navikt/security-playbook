import React from "react";
import { isActiveSidebarItem } from "@docusaurus/plugin-content-docs/client";
import DocSidebarItem from "@theme-original/DocSidebarItem";
import styles from "./styles.module.css";

export default function DocSidebarItemWrapper({ item, ...props }) {
  if (
    item.type === "category" &&
    item.href &&
    item.customProps?.sidebarOverviewLinkOnly
  ) {
    // Keep the category in Docusaurus's navigation data for breadcrumbs and pagination.
    const { href, label, className } = item;
    const link = { type: "link", href, label, className };
    if (
      isActiveSidebarItem(item, props.activePath) &&
      !isActiveSidebarItem(link, props.activePath)
    ) {
      link.className = [className, styles.activeSection].filter(Boolean).join(" ");
    }
    return <DocSidebarItem {...props} item={link} />;
  }
  return <DocSidebarItem {...props} item={item} />;
}
