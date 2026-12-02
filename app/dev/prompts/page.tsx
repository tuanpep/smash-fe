"use client";

import { Button, Container, Stack, Text, Title } from "@mantine/core";
import { notFound } from "next/navigation";
import { useMemo, useState } from "react";

import { createFakePromptsClient } from "@/modules/prompts/client";
import { HostPromptGate } from "@/modules/prompts/components/host-prompt-gate";
import { JoinPromptGate } from "@/modules/prompts/components/join-prompt-gate";
import { PromptsClientProvider } from "@/modules/prompts/prompts-client-context";

export default function DevPromptsPage() {
  const [joinNote, setJoinNote] = useState(
    "Join a ranged match to open sheets.",
  );
  const promptsClient = useMemo(
    () =>
      createFakePromptsClient({
        profile: { level: null },
        matches: [
          { id: "dev-open", levelMin: null, levelMax: null },
          { id: "dev-range", levelMin: "k", levelMax: "pro" },
          { id: "dev-mismatch", levelMin: "k", levelMax: "pro" },
        ],
      }),
    [],
  );

  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <main>
      <Container size="sm" py="xl">
        <Stack gap="md" data-testid="jit-prompts-section">
          <Title order={1} tabIndex={-1}>
            Just-in-time prompts
          </Title>
          <Text size="sm" c="dimmed" role="status" aria-live="polite">
            {joinNote}
          </Text>
          <PromptsClientProvider client={promptsClient}>
            <Stack gap="sm">
              <JoinPromptGate
                matchId="dev-open"
                joinLabel="Join open-level match"
                triggerTestId="prompt-join-open"
                onJoined={(result) =>
                  setJoinNote(`Joined open match (${result.levelFlag}).`)
                }
              />
              <JoinPromptGate
                matchId="dev-range"
                joinLabel="Join level-range match"
                triggerTestId="prompt-join-range"
                onJoined={(result) =>
                  setJoinNote(`Joined ranged match (${result.levelFlag}).`)
                }
                onNavigateFeed={() => setJoinNote("Returned to feed.")}
              />
              <Button
                variant="outline"
                data-testid="dev-set-mismatch-level"
                onClick={() => {
                  promptsClient.setProfile({ level: "tb" });
                  setJoinNote(
                    "Profile level set to TB — join range to mismatch.",
                  );
                }}
                styles={{
                  root: { minHeight: "var(--smash-control-height-touch)" },
                }}
              >
                Set level to TB (for mismatch)
              </Button>
              <JoinPromptGate
                matchId="dev-mismatch"
                joinLabel="Join with mismatch"
                triggerTestId="prompt-join-mismatch"
                onJoined={(result) =>
                  setJoinNote(`Joined mismatch match (${result.levelFlag}).`)
                }
                onNavigateFeed={() => setJoinNote("Returned to feed.")}
              />
              <HostPromptGate
                createLabel="Create match"
                onContinue={() => setJoinNote("Continue to create match.")}
                onReturnToFeed={() =>
                  setJoinNote("Host sheet dismissed to feed.")
                }
              />
            </Stack>
          </PromptsClientProvider>
        </Stack>
      </Container>
    </main>
  );
}
