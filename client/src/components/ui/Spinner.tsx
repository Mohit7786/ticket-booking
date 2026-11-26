export const Spinner = () => (
  <div className="flex items-center justify-center py-16">
    <div className="h-7 w-7 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
    <span className="ml-3 text-sm text-gray-500">Loading…</span>
  </div>
);
