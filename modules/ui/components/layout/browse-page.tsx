import { Stack, type StackProps } from "@mantine/core";
import type { ReactNode } from "react";

import classes from "./browse-page.module.css";

export function BrowsePage({
  children,
  gap = "lg",
  flush = false,
  className,
  ...props
}: StackProps & { children: ReactNode; flush?: boolean }) {
  const rootClass = flush ? `${classes.root} ${classes.flush}` : classes.root;

  return (
    <Stack
      gap={gap}
      className={className ? `${rootClass} ${className}` : rootClass}
      {...props}
    >
      {children}
    </Stack>
  );
}
