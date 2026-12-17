import React, { useContext } from "react";
import clsx from "clsx";
import { ThemeClassNames } from "@docusaurus/theme-common";
import DocCardHeading from "@theme-original/DocCard/Heading";
import Icon from "@theme/DocCard/Heading/Icon";
import Text from "@theme/DocCard/Heading/Text";
import Heading from "@theme/Heading";
import DocCardHeadingLevel from "@site/src/components/DocCardHeadingLevel";
import styles from "./styles.module.css";

export default function DocCardHeadingWrapper(props) {
  const level = useContext(DocCardHeadingLevel);
  if (!level) {
    return <DocCardHeading {...props} />;
  }

  const { item, title, icon } = props;
  return (
    <Heading
      as={level}
      className={clsx(ThemeClassNames.docs.docCard.heading, styles.cardTitle)}
      title={title}
    >
      {icon && <Icon item={item} icon={icon} />}
      <Text item={item} title={title} />
    </Heading>
  );
}
