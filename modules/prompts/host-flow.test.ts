import { describe, expect, test } from "vitest";

import { createFakePromptsClient } from "./client";
import { createHostFlowController } from "./lib/host-flow";

describe("host intro prompt", () => {
  test("the host sheet shows once and Not now returns to the feed", async () => {
    const client = createFakePromptsClient();
    const flow = createHostFlowController(client);

    const first = await flow.requestCreate();
    expect(first).toEqual({ status: "sheet" });

    const dismissed = await flow.notNow();
    expect(dismissed).toEqual({ status: "feed" });
    expect(client.hostIntroSeen).toBe(true);
    expect((await client.getProfile()).intent).toBeNull();

    const second = await flow.requestCreate();
    expect(second).toEqual({ status: "continue" });
  });

  test("Continue sets host intent and never shows the sheet again", async () => {
    const client = createFakePromptsClient();
    const flow = createHostFlowController(client);

    await flow.requestCreate();
    const continued = await flow.continueAsHost();
    expect(continued).toEqual({ status: "continue" });
    expect((await client.getProfile()).intent).toBe("host");

    const again = await createHostFlowController(client).requestCreate();
    expect(again).toEqual({ status: "continue" });
  });

  test("closing the sheet marks host intro seen", async () => {
    const client = createFakePromptsClient();
    const flow = createHostFlowController(client);

    await flow.requestCreate();
    await flow.dismissSheet();
    expect(client.hostIntroSeen).toBe(true);
    expect(await flow.requestCreate()).toEqual({ status: "continue" });
  });
});
