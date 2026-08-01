import { Sidebar } from './Sidebar';

export function AppShell({ children }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="pb-20 pt-6 md:ml-56 md:pb-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">{children}</div>
      </main>
    </div>
  );
}
