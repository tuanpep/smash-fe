import { PersonProfile } from "@/modules/people/components/person-profile";

export default async function PersonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PersonProfile personId={id} />;
}
