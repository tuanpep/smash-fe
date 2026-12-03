import { initialsFromDisplayName } from "@/lib/display-name";

import type { SmashPerson } from "./types";

export function createFixturePeople(): SmashPerson[] {
  return [
    {
      id: "host-an",
      displayName: "An Nguyen",
      initials: initialsFromDisplayName("An Nguyen"),
      level: "tbPlus",
      areaCode: "hcm-q1",
      hostedCount: 12,
      isHost: true,
    },
    {
      id: "p-lan",
      displayName: "Lan Pham",
      initials: initialsFromDisplayName("Lan Pham"),
      level: "y",
      areaCode: "hcm-bt",
      hostedCount: 0,
      isHost: false,
    },
    {
      id: "p-huy",
      displayName: "Huy Tran",
      initials: initialsFromDisplayName("Huy Tran"),
      level: "tb",
      areaCode: "hcm-q3",
      hostedCount: 2,
      isHost: true,
    },
    {
      id: "p-you",
      displayName: "Minh Anh",
      initials: initialsFromDisplayName("Minh Anh"),
      level: "tb",
      areaCode: "hcm-q1",
      hostedCount: 0,
      isHost: false,
    },
  ];
}
