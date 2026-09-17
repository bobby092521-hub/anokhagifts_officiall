import { LoadingState } from "@/components/ui/States";

export default function ProductLoading() {
  return (
    <div className="container-brand py-16">
      <LoadingState label="Loading product…" />
    </div>
  );
}
