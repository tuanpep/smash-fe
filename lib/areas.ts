/**
 * Seed areas for HCMC and Hanoi (Spec A1 / open item #3).
 * Codes are stable placeholders until smash-api seeds the real list.
 */
export type AreaOption = {
  code: string;
  city: "hcm" | "hn";
  nameVi: string;
  nameEn: string;
};

export const AREA_OPTIONS: AreaOption[] = [
  {
    code: "hcm-q1",
    city: "hcm",
    nameVi: "Quận 1",
    nameEn: "District 1",
  },
  {
    code: "hcm-q3",
    city: "hcm",
    nameVi: "Quận 3",
    nameEn: "District 3",
  },
  {
    code: "hcm-bt",
    city: "hcm",
    nameVi: "Bình Thạnh",
    nameEn: "Binh Thanh",
  },
  {
    code: "hn-hk",
    city: "hn",
    nameVi: "Hoàn Kiếm",
    nameEn: "Hoan Kiem",
  },
  {
    code: "hn-cg",
    city: "hn",
    nameVi: "Cầu Giấy",
    nameEn: "Cau Giay",
  },
  {
    code: "hn-tx",
    city: "hn",
    nameVi: "Thanh Xuân",
    nameEn: "Thanh Xuan",
  },
];

export function areaLabel(
  code: string | null | undefined,
  locale: string,
): string | null {
  if (!code) return null;
  const area = AREA_OPTIONS.find((item) => item.code === code);
  if (!area) return code;
  return locale.startsWith("vi") ? area.nameVi : area.nameEn;
}
