"use client";

import { Button, Group, PinInput, Stack, Text } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import classes from "./code-input.module.css";

export interface CodeInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  onResend?: () => void;
  resendLabel: string;
  resendingLabel: string;
  ariaLabel: string;
  resendCooldownSeconds?: number;
}

export function CodeInput({
  value,
  onChange,
  error,
  onResend,
  resendLabel,
  resendingLabel,
  ariaLabel,
  resendCooldownSeconds = 0,
}: CodeInputProps) {
  const [cooldown, setCooldown] = useState(resendCooldownSeconds);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleResend = () => {
    if (onResend && cooldown === 0) {
      onResend();
      setCooldown(resendCooldownSeconds);
    }
  };

  return (
    <Stack gap="xs">
      <PinInput
        value={value}
        onChange={onChange}
        length={6}
        oneTimeCode
        type="number"
        inputMode="numeric"
        error={!!error}
        className={classes["pin-input"]}
        styles={{
          input: {
            width: "52px",
            height: "52px",
          },
        }}
        aria-label={ariaLabel}
      />
      {error && (
        <Group gap="xs" role="alert">
          <IconAlertCircle
            size={16}
            style={{ color: "var(--mantine-color-error)" }}
          />
          <Text size="sm" style={{ color: "var(--mantine-color-error)" }}>
            {error}
          </Text>
        </Group>
      )}
      {onResend && (
        <Group justify="center">
          <Button
            variant="subtle"
            onClick={handleResend}
            disabled={cooldown > 0}
            className={classes.button}
          >
            {cooldown > 0 ? (
              <span role="timer" aria-live="off">
                {resendingLabel} ({cooldown}s)
              </span>
            ) : (
              resendLabel
            )}
          </Button>
        </Group>
      )}
    </Stack>
  );
}
