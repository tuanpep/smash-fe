"use client";

import { Drawer, Modal, useMantineTheme } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import type { ReactNode } from "react";

export interface BottomSheetProps {
  opened: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** Accessible name for the built-in close control (required for axe button-name). */
  closeLabel: string;
}

export function BottomSheet({
  opened,
  onClose,
  title,
  children,
  closeLabel,
}: BottomSheetProps) {
  const theme = useMantineTheme();
  const isMobile = useMediaQuery(`(max-width: ${theme.breakpoints.sm})`);
  const closeButtonProps = { "aria-label": closeLabel };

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
        closeButtonProps={closeButtonProps}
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
      closeButtonProps={closeButtonProps}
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
