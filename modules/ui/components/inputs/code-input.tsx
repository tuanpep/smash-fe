"use client";

import { Button, Group, PinInput, Stack, Text } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import classes from "./code-input.module.css";

const OTP_LENGTH = 6;

export interface CodeInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  onResend?: () => void;
  resendLabel: string;
  resendingLabel: string;
  /** Template for per-cell aria-label. Use `{n}` and `{total}` placeholders. */
  digitLabelTemplate: string;
  resendCooldownSeconds?: number;
}

function formatDigitLabel(template: string, n: number, total: number) {
  return template
    .replaceAll("{n}", String(n))
    .replaceAll("{total}", String(total));
}

export function CodeInput({
  value,
  onChange,
  error,
  onResend,
  resendLabel,
  resendingLabel,
  digitLabelTemplate,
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
        length={OTP_LENGTH}
        gap="xs"
        oneTimeCode
        type="number"
        inputMode="numeric"
        error={!!error}
        className={classes["pin-input"]}
        data-testid="code-input-pins"
        vars={() => ({
          root: { "--pin-input-size": "52px" },
        })}
        getInputProps={(index) => ({
          "aria-label": formatDigitLabel(
            digitLabelTemplate,
            index + 1,
            OTP_LENGTH,
          ),
        })}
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
            data-testid="code-input-resend"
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
