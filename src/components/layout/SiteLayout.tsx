import { Link, Outlet } from "react-router-dom";
import { paths } from "../../routes/routePaths";

export function SiteLayout() {
  return (
    <div className="min-h-screen bg-grave-black text-neutral-100">
      <header className="border-b border-neutral-800">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link to={paths.home} className="text-lg font-bold tracking-[0.22em]">GRAVEYARDE</Link>
          <nav className="flex flex-wrap items-center gap-5 text-sm text-neutral-300">
            <Link to={paths.explore}>Explore</Link>
            <Link to={paths.categories}>Categories</Link>
            <Link to={paths.resurrection}>Resurrection</Link>
            <Link to={paths.community}>Community</Link>
            <Link to={paths.signIn}>Sign in</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-16"><Outlet /></main>
      <footer className="border-t border-neutral-800 px-6 py-8 text-center text-sm text-neutral-500">
        Nothing Has to Stay Buried.
      </footer>
    </div>
  );
}
