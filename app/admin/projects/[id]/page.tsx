import Edit from "../../[entity]/[id]/page";
export default async function Project({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ client?: string }> }) {
  const { id } = await params;
  return <Edit params={Promise.resolve({ entity: "projects", id })} searchParams={searchParams} />;
}
