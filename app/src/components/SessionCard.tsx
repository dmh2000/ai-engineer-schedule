import type { Session } from "../types";
import { getDisplayTitle } from "../utils/generateMarkdown";

type Props = {
  session: Session;
  selected: boolean;
  onClick: () => void;
};

const typeBadgeColors: Record<string, string> = {
  workshop: "bg-amber-500/20 text-amber-400",
  talk: "bg-indigo-500/20 text-indigo-400",
  keynote: "bg-rose-500/20 text-rose-400",
  track_keynote: "bg-rose-500/20 text-rose-400",
  lightning: "bg-emerald-500/20 text-emerald-400",
  expo_session: "bg-cyan-500/20 text-cyan-400",
};

export default function SessionCard({ session, selected, onClick }: Props) {
  const title = getDisplayTitle(session);
  const typeLabel = session.type.replace("_", " ");
  const badgeColor = typeBadgeColors[session.type] ?? "bg-gray-500/20 text-gray-400";

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-lg p-4 border transition-all duration-200 flex items-center gap-4 hover:border-indigo-500/50 cursor-pointer ${
        selected
          ? "border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/30"
          : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
      }`}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span
            className={`text-xs font-medium uppercase px-2 py-0.5 rounded ${badgeColor}`}
          >
            {typeLabel}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-500">
            {session.room}
          </span>
          {session.track && (
            <span className="text-xs text-gray-400 dark:text-gray-600">
              · {session.track}
            </span>
          )}
        </div>
        <h3
          className="font-semibold text-gray-900 dark:text-gray-100 truncate"
          title={title}
        >
          {title}
        </h3>
        {session.speakers.length > 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {session.speakers.join(", ")}
          </p>
        )}
      </div>

      <div
        className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
          selected
            ? "border-indigo-500 bg-indigo-500 text-white"
            : "border-gray-300 dark:border-gray-600"
        }`}
      >
        {selected && (
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
    </button>
  );
}
