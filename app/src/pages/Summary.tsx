import { useLocation, useNavigate, Link } from "react-router-dom";
import { groupSessions } from "../data/groupSessions";
import { generateMarkdown, getDisplayTitle } from "../utils/generateMarkdown";
import sessionsData from "../data/sessions-sorted.json";
import type { Session, SessionData } from "../types";
import ThemeToggle from "../components/ThemeToggle";

const data = sessionsData as SessionData;
const groups = groupSessions(data.sessions);

export default function Summary() {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state as {
    selections: [number, Session][];
    skipped: number[];
  } | null;

  if (!state) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <p className="text-gray-400 mb-4">No schedule data found.</p>
        <Link to="/" className="text-indigo-400 hover:text-indigo-300">
          Start over
        </Link>
      </div>
    );
  }

  const selections = new Map<number, Session>(state.selections);
  const skipped = new Set<number>(state.skipped);

  const markdown = generateMarkdown(groups, selections, skipped);

  function download() {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-schedule.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  // Group entries by day for the visual preview
  const dayMap = new Map<string, { groupIndex: number }[]>();
  groups.forEach((g, i) => {
    const list = dayMap.get(g.day) ?? [];
    list.push({ groupIndex: i });
    dayMap.set(g.day, list);
  });

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <h1 className="text-sm font-semibold text-gray-900 dark:text-white">
            Your Schedule
          </h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="text-sm text-gray-400 hover:text-gray-300 transition-colors"
            >
              Start Over
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-6">
        <div className="max-w-3xl mx-auto">
          {Array.from(dayMap.entries()).map(([day, entries]) => (
            <div key={day} className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                {day}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-gray-500 dark:text-gray-400">
                      <th className="py-2 pr-4 font-medium">Time</th>
                      <th className="py-2 pr-4 font-medium">Session</th>
                      <th className="py-2 pr-4 font-medium">Room</th>
                      <th className="py-2 font-medium">Speakers</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map(({ groupIndex }) => {
                      const group = groups[groupIndex];
                      const session = selections.get(groupIndex);
                      const isSkipped = skipped.has(groupIndex);

                      if (!session && !isSkipped) return null;

                      return (
                        <tr
                          key={groupIndex}
                          className="border-b border-gray-100 dark:border-gray-800"
                        >
                          <td className="py-2 pr-4 whitespace-nowrap text-gray-700 dark:text-gray-300">
                            {group.timeRange}
                          </td>
                          {isSkipped ? (
                            <>
                              <td className="py-2 pr-4 italic text-gray-400">
                                (skipped)
                              </td>
                              <td className="py-2 pr-4 text-gray-400">—</td>
                              <td className="py-2 text-gray-400">—</td>
                            </>
                          ) : (
                            <>
                              <td className="py-2 pr-4 text-gray-900 dark:text-gray-100">
                                {getDisplayTitle(session!)}
                              </td>
                              <td className="py-2 pr-4 text-gray-700 dark:text-gray-300">
                                {session!.room}
                              </td>
                              <td className="py-2 text-gray-700 dark:text-gray-300">
                                {session!.speakers.join(", ") || "—"}
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer className="sticky bottom-0 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-t border-gray-200 dark:border-gray-800 px-4 py-3">
        <div className="max-w-3xl mx-auto flex justify-center">
          <button
            onClick={download}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-colors"
          >
            Download my-schedule.md
          </button>
        </div>
      </footer>
    </div>
  );
}
