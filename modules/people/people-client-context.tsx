"use client";

import { createContext, useContext, type ReactNode } from "react";

import { createFakePeopleClient, type PeopleClient } from "./lib/client";

const peopleClient = createFakePeopleClient();

const PeopleClientContext = createContext<PeopleClient>(peopleClient);

export function PeopleClientProvider({
  client = peopleClient,
  children,
}: {
  client?: PeopleClient;
  children: ReactNode;
}) {
  return (
    <PeopleClientContext.Provider value={client}>
      {children}
    </PeopleClientContext.Provider>
  );
}

export function usePeopleClient(): PeopleClient {
  return useContext(PeopleClientContext);
}
