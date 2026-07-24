import type { ViewMode } from "./Topbar";

export default function MasonryGrid({
  view = "grid",
  children,
}: {
  view?: ViewMode;
  children: React.ReactNode;
}) {
  if (view === "list") {
    return <div className="flex flex-col gap-3">{children}</div>;
  }

  return <div className="masonry columns-1 sm:columns-2 xl:columns-3 2xl:columns-4">{children}</div>;
}
