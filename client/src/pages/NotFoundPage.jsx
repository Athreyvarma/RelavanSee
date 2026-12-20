import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { EmptyState } from "../components/common/States.jsx";

export function NotFoundPage() {
  return (
    <EmptyState
      icon={Compass}
      title="Page not found"
      description="The route you requested does not exist. Head back home or start a new idea analysis."
      action={
        <Link
          to="/"
          className="inline-flex items-center rounded-xl bg-[#A78BFA] px-5 py-2.5 text-sm font-semibold text-[#080B14] hover:bg-[#C77DFF]"
        >
          Go Home
        </Link>
      }
    />
  );
}
