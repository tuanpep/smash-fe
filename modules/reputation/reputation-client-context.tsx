"use client";

import { createContext, useContext, type ReactNode } from "react";

import {
  createFakeReputationClient,
  type ReputationClient,
} from "./lib/client";

/** Dev store until smash-api reputation routes exist. */
export const reputationClient = createFakeReputationClient();

const ReputationClientContext =
  createContext<ReputationClient>(reputationClient);

export function ReputationClientProvider({
  client = reputationClient,
  children,
}: {
  client?: ReputationClient;
  children: ReactNode;
}) {
  return (
    <ReputationClientContext.Provider value={client}>
      {children}
    </ReputationClientContext.Provider>
  );
}

export function useReputationClient(): ReputationClient {
  return useContext(ReputationClientContext);
}
