"use client";

import {
  Badge,
  Button,
  Divider,
  Group,
  Paper,
  Select,
  Stack,
  Text,
  TextInput,
  Title,
  useMantineTheme,
} from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";

import { AREA_OPTIONS, areaLabel } from "@/lib/areas";
import type { LevelId } from "@/lib/theme/smash-tokens";
import { LevelBadge } from "@/modules/ui/components/display/level-badge";
import { LevelPicker } from "@/modules/ui/components/inputs/level-picker";
import { BrowsePage } from "@/modules/ui/components/layout/browse-page";
import { BottomSheet } from "@/modules/ui/components/overlays/bottom-sheet";

import {
  createLocalCompletenessDismissStore,
  isCompletenessCardHidden,
  type CompletenessDismissStore,
} from "../lib/dismiss";
import { buildProfilePatch, isEmptyPatch } from "../lib/patch";
import type { ProfileCompletenessField, ProfilePatch } from "../lib/types";
import { useProfileClient } from "../profile-client-context";

import { AvatarField } from "./avatar-field";
import { ProfileCompletenessPanel } from "./profile-completeness-panel";

type EditorField = ProfileCompletenessField | null;

/** Lazy so localStorage is never touched at module evaluate time. */
let dismissStore: CompletenessDismissStore | null = null;

function getDismissStore(): CompletenessDismissStore {
  if (!dismissStore) {
    dismissStore = createLocalCompletenessDismissStore();
  }
  return dismissStore;
}

export function ProfileScreen({
  reputation,
}: {
  reputation?: ReactNode;
} = {}) {
  const t = useTranslations("Profile");
  const tLevel = useTranslations("Level");
  const tCommon = useTranslations("Common");
  const tConnect = useTranslations("Connect");
  const tUpgrade = useTranslations("Upgrade");
  const locale = useLocale();
  const theme = useMantineTheme();
  const client = useProfileClient();

  const {
    data: me,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["profile", "me"],
    queryFn: () => client.getMe(),
  });

  const [cardHidden, setCardHidden] = useState(false);
  const [editor, setEditor] = useState<EditorField>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [levelDraft, setLevelDraft] = useState<LevelId | null>(null);
  const [areaDraft, setAreaDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  const levelLabels = useMemo(() => {
    const labels = {} as Record<LevelId, string>;
    for (const id of theme.other.levelOrder as LevelId[]) {
      labels[id] = tLevel(`label.${id}`);
    }
    return labels;
  }, [tLevel, theme.other.levelOrder]);

  const cardIsHidden =
    cardHidden ||
    (me != null && isCompletenessCardHidden(getDismissStore(), me.userId));

  function openEditor(field: ProfileCompletenessField) {
    if (!me) return;
    setSaveError(false);
    setNameError(null);
    setEditor(field);
    if (field === "display_name") {
      setNameDraft(me.profile.display_name ?? "");
    }
    if (field === "level") {
      setLevelDraft(me.profile.level);
    }
    if (field === "area_code") {
      setAreaDraft(me.profile.area_code);
    }
    if (field === "avatar_url") {
      // Avatar uploads inline; focus the upload control.
      document
        .querySelector<HTMLButtonElement>(
          '[data-testid="profile-avatar-upload"]',
        )
        ?.focus();
      setEditor(null);
    }
  }

  async function applyPatch(patch: ProfilePatch) {
    if (!me) return;
    const body = buildProfilePatch(me.profile, patch);
    if (isEmptyPatch(body)) {
      setEditor(null);
      return;
    }
    setSaving(true);
    setSaveError(false);
    try {
      await client.patchProfile(body);
      await refetch();
      setEditor(null);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  async function saveName() {
    const trimmed = nameDraft.trim();
    if (!trimmed) {
      setNameError(t("nameRequired"));
      return;
    }
    if (trimmed.length < 2) {
      setNameError(t("nameTooShort"));
      return;
    }
    setNameError(null);
    await applyPatch({ display_name: trimmed });
  }

  async function saveLevel() {
    if (levelDraft == null) {
      setEditor(null);
      return;
    }
    await applyPatch({ level: levelDraft });
  }

  async function saveArea() {
    await applyPatch({ area_code: areaDraft });
  }

  function handleDismissCard() {
    if (!me) return;
    const hideDays = theme.other.completenessCardHideDays ?? 14;
    getDismissStore().dismiss(me.userId, hideDays);
    setCardHidden(true);
  }

  if (isLoading || !me) {
    return (
      <BrowsePage>
        <Text data-testid="profile-loading">{t("loadingLabel")}</Text>
      </BrowsePage>
    );
  }

  const { profile, initials, profileCompleteness } = me;
  const isAutoName = profile.display_name == null;
  const area = areaLabel(profile.area_code, locale);

  return (
    <BrowsePage data-testid="profile-page">
      <Title order={1}>{t("title")}</Title>

      {!cardIsHidden && (
        <ProfileCompletenessPanel
          completeness={profileCompleteness}
          onDismiss={handleDismissCard}
          onChipClick={openEditor}
        />
      )}

      <Paper withBorder radius="md" p="md">
        <Stack gap="md" data-testid="profile-fields">
          <AvatarField
            displayName={profile.display_name_effective}
            initials={initials}
            avatarUrl={profile.avatar_url}
            client={client}
            onUploaded={async (avatarUrl) => {
              await client.patchProfile({ avatar_url: avatarUrl });
              await refetch();
            }}
          />

          <Stack gap={4}>
            <Group justify="space-between" align="center">
              <Text fw={500}>{t("nameLabel")}</Text>
              <Button
                variant="subtle"
                size="compact-md"
                style={{ minHeight: 44 }}
                onClick={() => openEditor("display_name")}
                data-testid="profile-edit-name"
              >
                {profile.display_name ? t("edit") : t("add")}
              </Button>
            </Group>
            <Group gap="xs">
              <Text data-testid="profile-display-name">
                {profile.display_name_effective}
              </Text>
              {isAutoName && (
                <Badge variant="light" data-testid="profile-name-auto-badge">
                  {t("nameAutoBadge")}
                </Badge>
              )}
            </Group>
            {isAutoName && (
              <Text size="sm" c="dimmed">
                {t("nameAutoHint")}
              </Text>
            )}
          </Stack>
          <Divider />

          <Stack gap={4}>
            <Group justify="space-between" align="center">
              <Text fw={500}>{t("items.level")}</Text>
              <Button
                variant="subtle"
                size="compact-md"
                style={{ minHeight: 44 }}
                onClick={() => openEditor("level")}
                data-testid="profile-edit-level"
              >
                {profile.level ? t("edit") : t("add")}
              </Button>
            </Group>
            {profile.level ? (
              <LevelBadge
                level={profile.level}
                label={levelLabels[profile.level]}
                data-testid="profile-level-badge"
              />
            ) : (
              <Text c="dimmed" data-testid="profile-level-empty">
                {t("notSet")}
              </Text>
            )}
          </Stack>
          <Divider />

          <Stack gap={4}>
            <Group justify="space-between" align="center">
              <Text fw={500}>{t("items.area")}</Text>
              <Button
                variant="subtle"
                size="compact-md"
                style={{ minHeight: 44 }}
                onClick={() => openEditor("area_code")}
                data-testid="profile-edit-area"
              >
                {profile.area_code ? t("edit") : t("add")}
              </Button>
            </Group>
            <Text
              c={area ? undefined : "dimmed"}
              data-testid="profile-area-value"
            >
              {area ?? t("notSet")}
            </Text>
          </Stack>
          <Divider />
          <Stack gap={4}>
            <Text fw={500}>{tConnect("profileRow")}</Text>
            <Text size="sm" c="dimmed">
              {tConnect("body")}
            </Text>
            <Button
              component="a"
              href="/auth"
              variant="default"
              data-testid="profile-connect"
            >
              {tConnect("title")}
            </Button>
          </Stack>
          <Divider />
          <Stack gap={4}>
            <Text fw={500}>{tUpgrade("title")}</Text>
            <Text size="sm" c="dimmed">
              {tUpgrade("intro", { count: 1 })}
            </Text>
            <Button
              component="a"
              href="/auth"
              variant="light"
              data-testid="profile-upgrade"
            >
              {tUpgrade("create")}
            </Button>
          </Stack>
          <Divider />
          <Button
            component="a"
            href="/auth"
            variant="subtle"
            data-testid="profile-sign-out"
          >
            {t("signOut")}
          </Button>
        </Stack>
      </Paper>

      {reputation}

      <BottomSheet
        opened={editor === "display_name"}
        onClose={() => setEditor(null)}
        title={t("nameLabel")}
        closeLabel={tCommon("close")}
      >
        <Stack gap="md">
          <TextInput
            label={t("nameLabel")}
            placeholder={t("namePlaceholder")}
            value={nameDraft}
            onChange={(event) => setNameDraft(event.currentTarget.value)}
            error={nameError ?? undefined}
            data-testid="profile-name-input"
            styles={{
              input: { minHeight: 48, fontSize: 16 },
            }}
          />
          {saveError && (
            <Text role="alert" style={{ color: "var(--mantine-color-error)" }}>
              {t("saveError")}
            </Text>
          )}
          <Button
            variant="default"
            onClick={() => void saveName()}
            loading={saving}
            data-testid="profile-name-save"
            style={{
              minHeight: 48,
              // Text-1 on fill-2 meets AA even with axe antialias sampling in sheets.
              color: "var(--mantine-color-text)",
            }}
          >
            {saving ? t("saving") : t("save")}
          </Button>
        </Stack>
      </BottomSheet>

      <BottomSheet
        opened={editor === "level"}
        onClose={() => setEditor(null)}
        title={t("items.level")}
        closeLabel={tCommon("close")}
      >
        <Stack gap="md">
          <LevelPicker
            value={levelDraft}
            onChange={setLevelDraft}
            labels={levelLabels}
          />
          {saveError && (
            <Text role="alert" style={{ color: "var(--mantine-color-error)" }}>
              {t("saveError")}
            </Text>
          )}
          <Group grow>
            <Button
              variant="default"
              onClick={() => setEditor(null)}
              style={{ minHeight: 48, color: "var(--mantine-color-text)" }}
            >
              {tCommon("cancel")}
            </Button>
            <Button
              variant="default"
              onClick={() => void saveLevel()}
              loading={saving}
              data-testid="profile-level-save"
              style={{ minHeight: 48, color: "var(--mantine-color-text)" }}
            >
              {saving ? t("saving") : t("save")}
            </Button>
          </Group>
        </Stack>
      </BottomSheet>

      <BottomSheet
        opened={editor === "area_code"}
        onClose={() => setEditor(null)}
        title={t("items.area")}
        closeLabel={tCommon("close")}
      >
        <Stack gap="md">
          <Select
            label={t("items.area")}
            placeholder={t("items.area")}
            data={AREA_OPTIONS.map((option) => ({
              value: option.code,
              label: locale.startsWith("vi") ? option.nameVi : option.nameEn,
            }))}
            value={areaDraft}
            onChange={setAreaDraft}
            clearable
            data-testid="profile-area-select"
            styles={{
              input: { minHeight: 48, fontSize: 16 },
            }}
          />
          {saveError && (
            <Text role="alert" style={{ color: "var(--mantine-color-error)" }}>
              {t("saveError")}
            </Text>
          )}
          <Button
            variant="default"
            onClick={() => void saveArea()}
            loading={saving}
            data-testid="profile-area-save"
            style={{
              minHeight: 48,
              color: "var(--mantine-color-text)",
            }}
          >
            {saving ? t("saving") : t("save")}
          </Button>
        </Stack>
      </BottomSheet>
    </BrowsePage>
  );
}
