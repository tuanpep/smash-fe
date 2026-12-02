"use client";

import { Button, Stack } from "@mantine/core";
import { IconBrandFacebook, IconBrandGoogle } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

import { useAuthClient } from "../auth-client-context";

import classes from "./social-buttons.module.css";

export function SocialButtons({
  disabled = false,
  next = null,
}: {
  disabled?: boolean;
  next?: string | null;
}) {
  const t = useTranslations("Auth.welcome");
  const client = useAuthClient();

  return (
    <Stack gap="sm" data-testid="auth-social-buttons">
      <Button
        component="a"
        href={client.getGoogleAuthUrl(next)}
        variant="default"
        leftSection={<IconBrandGoogle size={18} aria-hidden />}
        className={classes.button}
        disabled={disabled}
        data-testid="auth-google"
      >
        {t("google")}
      </Button>
      <Button
        component="a"
        href={client.getFacebookAuthUrl(next)}
        variant="default"
        leftSection={<IconBrandFacebook size={18} aria-hidden />}
        className={classes.button}
        disabled={disabled}
        data-testid="auth-facebook"
      >
        {t("facebook")}
      </Button>
    </Stack>
  );
}
