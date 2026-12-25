import List from "../[entity]/page";
export default function Projects({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  return <List params={Promise.resolve({ entity: "projects" })} searchParams={searchParams} />;
}
