// a template remounts on every navigation, so each page fades in
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="page-in pt-[4.5rem]">
      {children}
    </main>
  );
}
