"use client";

import { createContext, useContext, type ReactNode } from "react";

import { authClient, type AuthClient } from "./client";

const AuthClientContext = createContext<AuthClient>(authClient);

export function AuthClientProvider({
  client,
  children,
}: {
  client: AuthClient;
  children: ReactNode;
}) {
  return (
    <AuthClientContext.Provider value={client}>
      {children}
    </AuthClientContext.Provider>
  );
}

export function useAuthClient(): AuthClient {
  return useContext(AuthClientContext);
}
