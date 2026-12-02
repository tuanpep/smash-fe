"use client";

import { Drawer, Modal, Text, useMantineTheme } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useEffect, useId, useRef, type ReactNode } from "react";

export interface BottomSheetProps {
  opened: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** Accessible name for the built-in close control (required for axe button-name). */
  closeLabel: string;
  /** Optional test id on the sheet body. */
  "data-testid"?: string;
}

export function BottomSheet({
  opened,
  onClose,
  title,
  children,
  closeLabel,
  "data-testid": dataTestId,
}: BottomSheetProps) {
  const theme = useMantineTheme();
  const isMobile = useMediaQuery(`(max-width: ${theme.breakpoints.sm})`);
  const titleId = useId();
  const titleRef = useRef<HTMLDivElement>(null);
  const closeButtonProps = {
    "aria-label": closeLabel,
  } as const;

  function focusTitle() {
    titleRef.current?.focus();
  }

  useEffect(() => {
    if (!opened) {
      return;
    }
    const timer = window.setTimeout(focusTitle, 50);
    return () => window.clearTimeout(timer);
  }, [opened]);

  const titleNode = (
    <Text
      ref={titleRef}
      component="div"
      id={titleId}
      role="heading"
      aria-level={2}
      tabIndex={-1}
      fw={600}
      size="lg"
      data-testid={dataTestId ? `${dataTestId}-title` : undefined}
      style={{ outline: "none" }}
    >
      {title}
    </Text>
  );

  const body = <div data-testid={dataTestId}>{children}</div>;
  const transitionProps = { onEntered: focusTitle };

  if (isMobile) {
    return (
      <Drawer
        opened={opened}
        onClose={onClose}
        title={titleNode}
        position="bottom"
        trapFocus
        returnFocus
        closeOnEscape
        closeOnClickOutside
        closeButtonProps={closeButtonProps}
        aria-labelledby={titleId}
        transitionProps={transitionProps}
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
        {body}
      </Drawer>
    );
  }

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={titleNode}
      size={480}
      centered
      trapFocus
      returnFocus
      closeOnEscape
      closeOnClickOutside
      closeButtonProps={closeButtonProps}
      aria-labelledby={titleId}
      transitionProps={transitionProps}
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
      {body}
    </Modal>
  );
}
