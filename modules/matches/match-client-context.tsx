"use client";

import { createContext, useContext, type ReactNode } from "react";

import { createFakeMatchClient, type MatchClient } from "./lib/client";

/** Dev catalogue until smash-api match routes exist. */
export const matchClient = createFakeMatchClient();

const MatchClientContext = createContext<MatchClient>(matchClient);

export function MatchClientProvider({
  client = matchClient,
  children,
}: {
  client?: MatchClient;
  children: ReactNode;
}) {
  return (
    <MatchClientContext.Provider value={client}>
      {children}
    </MatchClientContext.Provider>
  );
}

export function useMatchClient(): MatchClient {
  return useContext(MatchClientContext);
}
