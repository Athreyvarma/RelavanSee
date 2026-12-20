import { Navbar } from "./Navbar.jsx";
import { Footer } from "./Footer.jsx";

export function Layout({ children, health }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar mockMode={Boolean(health?.mockMode)} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
      <Footer health={health} />
    </div>
  );
}
