import type { ReactNode } from "react";

import { BrowseProviders } from "./providers";

export default function BrowseLayout({ children }: { children: ReactNode }) {
  return <BrowseProviders>{children}</BrowseProviders>;
}
