"use client";

import { Button, Group, PinInput, Stack, Text } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { useEffect, useState } from "react";

import classes from "./code-input.module.css";

const OTP_LENGTH = 6;

export interface CodeInputProps {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  error?: string;
  onResend?: () => void;
  resendLabel: string;
  resendingLabel: string;
  /** Template for per-cell aria-label. Use `{n}` and `{total}` placeholders. */
  digitLabelTemplate: string;
  /**
   * Controlled remaining cooldown (seconds) from the API response.
   * When set, the parent owns the timer (FE-11).
   */
  cooldownSeconds?: number;
  /**
   * Uncontrolled initial cooldown; also re-applied after resend when
   * `cooldownSeconds` is not provided (FE-12 /dev/ui).
   */
  resendCooldownSeconds?: number;
  disabled?: boolean;
  autoFocus?: boolean;
  showResend?: boolean;
}

function formatDigitLabel(template: string, n: number, total: number) {
  return template
    .replaceAll("{n}", String(n))
    .replaceAll("{total}", String(total));
}

export function CodeInput({
  value,
  onChange,
  onComplete,
  error,
  onResend,
  resendLabel,
  resendingLabel,
  digitLabelTemplate,
  cooldownSeconds,
  resendCooldownSeconds = 0,
  disabled = false,
  autoFocus = false,
  showResend = true,
}: CodeInputProps) {
  const controlled = cooldownSeconds !== undefined;
  const [internalCooldown, setInternalCooldown] = useState(
    resendCooldownSeconds,
  );

  useEffect(() => {
    if (controlled) return;
    if (internalCooldown <= 0) return;
    const timer = setTimeout(
      () => setInternalCooldown((current) => Math.max(0, current - 1)),
      1000,
    );
    return () => clearTimeout(timer);
  }, [controlled, internalCooldown]);

  const remaining = controlled ? cooldownSeconds : internalCooldown;
  const coolingDown = remaining > 0;
  // Pin disable must not block Resend (e.g. expired codes still allow resend).
  const resendDisabled = coolingDown || !onResend;

  const handleResend = () => {
    if (!onResend || coolingDown) return;
    onResend();
    if (!controlled) {
      setInternalCooldown(resendCooldownSeconds);
    }
  };

  return (
    <Stack gap="xs">
      <PinInput
        value={value}
        onChange={onChange}
        onComplete={onComplete}
        length={OTP_LENGTH}
        gap="xs"
        oneTimeCode
        type="number"
        inputMode="numeric"
        error={!!error}
        disabled={disabled}
        autoFocus={autoFocus}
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
        <Group gap="xs" role="alert" data-testid="auth-code-error">
          <IconAlertCircle
            size={16}
            style={{ color: "var(--mantine-color-error)" }}
          />
          <Text size="sm" style={{ color: "var(--mantine-color-error)" }}>
            {error}
          </Text>
        </Group>
      )}
      {showResend && onResend && (
        <Group justify="center">
          <Button
            variant="subtle"
            onClick={handleResend}
            disabled={resendDisabled}
            className={classes.button}
            data-testid="code-input-resend"
          >
            {coolingDown ? (
              <span role="timer" aria-live="off">
                {resendingLabel} ({remaining}s)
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
