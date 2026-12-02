"use client";

import { Button, Group, PinInput, Stack, Text } from "@mantine/core";

import classes from "./code-input.module.css";

export interface CodeInputProps {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  error?: string;
  onResend?: () => void;
  resendLabel?: string;
  /** Label shown while cooldown is active; receives remaining seconds. */
  resendCooldownLabel?: (seconds: number) => string;
  /**
   * Remaining resend cooldown in seconds, driven by the API response.
   * When > 0 the resend control is disabled and shows the countdown.
   */
  cooldownSeconds?: number;
  disabled?: boolean;
  autoFocus?: boolean;
  ariaLabel?: string;
  /** Accessible name for the pin group (fieldset / group label). */
  groupLabel?: string;
  showResend?: boolean;
}

export function CodeInput({
  value,
  onChange,
  onComplete,
  error,
  onResend,
  resendLabel = "Resend code",
  resendCooldownLabel,
  cooldownSeconds = 0,
  disabled = false,
  autoFocus = false,
  ariaLabel = "Verification code digit",
  groupLabel,
  showResend = true,
}: CodeInputProps) {
  const coolingDown = cooldownSeconds > 0;
  // Pin disable must not block Resend (e.g. expired codes still allow resend).
  const resendDisabled = coolingDown || !onResend;

  return (
    <Stack gap="xs">
      <PinInput
        value={value}
        onChange={onChange}
        onComplete={onComplete}
        length={6}
        oneTimeCode
        type="number"
        inputMode="numeric"
        error={!!error}
        disabled={disabled}
        autoFocus={autoFocus}
        ariaLabel={groupLabel ?? ariaLabel}
        className={classes["pin-input"]}
        data-testid="auth-code-pin"
      />
      {error && (
        <Text c="error" size="sm" role="alert" data-testid="auth-code-error">
          {error}
        </Text>
      )}
      {showResend && onResend && (
        <Group justify="center">
          <Button
            variant="subtle"
            onClick={onResend}
            disabled={resendDisabled}
            className={classes.button}
            data-testid="auth-code-resend"
          >
            {coolingDown ? (
              <span role="timer" aria-live="off">
                {resendCooldownLabel
                  ? resendCooldownLabel(cooldownSeconds)
                  : `${resendLabel} (${cooldownSeconds}s)`}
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
