"use client";

import { Button, Group, PinInput, Stack, Text } from "@mantine/core";
import { useEffect, useState } from "react";
import classes from "./code-input.module.css";

export interface CodeInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  onResend?: () => void;
  resendLabel?: string;
  resendingLabel?: string;
  ariaLabel?: string;
}

export function CodeInput({
  value,
  onChange,
  error,
  onResend,
  resendLabel = "Resend code",
  resendingLabel = "Code sent",
  ariaLabel = "Verification code digit",
}: CodeInputProps) {
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleResend = () => {
    if (onResend && cooldown === 0) {
      onResend();
      setCooldown(60);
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
        aria-label={ariaLabel}
        className={classes["pin-input"]}
      />
      {error && (
        <Text c="error" size="sm">
          {error}
        </Text>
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
              <span role="timer" aria-live="polite">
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
