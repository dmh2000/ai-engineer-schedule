import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          AI Engineer Europe 2026
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400 mb-1">
          April 8–10, 2026 · London, UK
        </p>
        <p className="text-gray-400 dark:text-gray-500 mb-8">
          Build your personal conference schedule by stepping through each time
          slot and picking the sessions you want to attend.
        </p>
        <Link
          to="/build"
          className="inline-block px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-colors"
        >
          Start Building Schedule
        </Link>
      </div>
    </div>
  );
}
