import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useWizard } from "../hooks/useWizard";
import { groupSessions } from "../data/groupSessions";
import sessionsData from "../data/sessions-sorted.json";
import type { SessionData } from "../types";
import SessionCard from "../components/SessionCard";
import ProgressBar from "../components/ProgressBar";
import ThemeToggle from "../components/ThemeToggle";

const data = sessionsData as SessionData;
const groups = groupSessions(data.sessions);

export default function Wizard() {
  const navigate = useNavigate();
  const wizard = useWizard(groups);

  useEffect(() => {
    if (wizard.isComplete) {
      navigate("/summary", {
        state: {
          selections: Array.from(wizard.selections.entries()),
          skipped: Array.from(wizard.skipped),
        },
      });
    }
  }, [wizard.isComplete, wizard.selections, wizard.skipped, navigate]);

  if (wizard.isComplete) return null;

  const group = groups[wizard.currentStep];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <h1 className="text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">
            Schedule Builder
          </h1>
          <div className="flex-1">
            <ProgressBar current={wizard.currentStep} total={wizard.totalSteps} />
          </div>
          <button
            onClick={wizard.restart}
            className="text-sm text-red-400 hover:text-red-300 transition-colors whitespace-nowrap"
          >
            Restart
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-4 py-6">
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {group.day}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              {group.timeRange} · {group.sessions.length} session
              {group.sessions.length !== 1 ? "s" : ""} available
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {group.sessions.map((session, i) => (
              <SessionCard
                key={i}
                session={session}
                selected={wizard.currentSelection === session}
                onClick={() => wizard.selectSession(session)}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Footer nav */}
      <footer className="sticky bottom-0 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-t border-gray-200 dark:border-gray-800 px-4 py-3">
        <div className="max-w-3xl mx-auto flex justify-between">
          <button
            onClick={wizard.goBack}
            disabled={wizard.currentStep === 0}
            className="px-5 py-2 rounded-lg text-sm font-medium transition-colors bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Back
          </button>
          <div className="flex gap-3">
            <button
              onClick={wizard.skip}
              className="px-5 py-2 rounded-lg text-sm font-medium transition-colors bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              Skip
            </button>
            <button
              onClick={wizard.next}
              disabled={!wizard.currentSelection}
              className="px-5 py-2 rounded-lg text-sm font-medium transition-colors bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
