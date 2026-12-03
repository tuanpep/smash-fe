export type ActivityKind = "hosted" | "joined" | "followed";

export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  name: string;
  venue?: string;
  at: string;
};

export function createFixtureActivity(now = Date.now()): ActivityItem[] {
  return [
    {
      id: "a1",
      kind: "hosted",
      name: "An Nguyen",
      venue: "Nhà thi đấu Quận 1",
      at: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "a2",
      kind: "joined",
      name: "Lan Pham",
      venue: "Sân cầu lông Bình Thạnh",
      at: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "a3",
      kind: "followed",
      name: "Huy Tran",
      at: new Date(now - 26 * 60 * 60 * 1000).toISOString(),
    },
  ];
}
