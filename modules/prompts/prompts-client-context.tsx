"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { PromptsClient } from "./client";

const PromptsClientContext = createContext<PromptsClient | null>(null);

export function PromptsClientProvider({
  client,
  children,
}: {
  client: PromptsClient;
  children: ReactNode;
}) {
  return (
    <PromptsClientContext.Provider value={client}>
      {children}
    </PromptsClientContext.Provider>
  );
}

export function usePromptsClient(): PromptsClient {
  const client = useContext(PromptsClientContext);
  if (!client) {
    throw new Error(
      "usePromptsClient must be used within PromptsClientProvider",
    );
  }
  return client;
}
