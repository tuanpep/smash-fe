"use client";

import { Drawer, Modal, useMantineTheme } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import type { ReactNode } from "react";

export interface BottomSheetProps {
  opened: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
}

export function BottomSheet({
  opened,
  onClose,
  title,
  children,
}: BottomSheetProps) {
  const theme = useMantineTheme();
  const isMobile = useMediaQuery(`(max-width: ${theme.breakpoints.sm})`);

  if (isMobile) {
    return (
      <Drawer
        opened={opened}
        onClose={onClose}
        title={title}
        position="bottom"
        trapFocus
        returnFocus
        closeOnEscape
        styles={{
          body: {
            maxHeight: theme.other.sheetMaxHeight,
          },
          content: {
            borderRadius: "var(--smash-sheet-radius)",
          },
          close: {
            minHeight: `${theme.other.touchTarget}px`,
            minWidth: `${theme.other.touchTarget}px`,
          },
        }}
      >
        {children}
      </Drawer>
    );
  }

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={title}
      size={480}
      centered
      trapFocus
      returnFocus
      closeOnEscape
      styles={{
        body: {
          maxHeight: theme.other.sheetMaxHeight,
        },
        close: {
          minHeight: `${theme.other.touchTarget}px`,
          minWidth: `${theme.other.touchTarget}px`,
        },
      }}
    >
      {children}
    </Modal>
  );
}
