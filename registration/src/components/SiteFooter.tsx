export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-band">
      <div className="wrap flex flex-col gap-2 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          5by5 Register, part of{" "}
          <a className="link" href="https://5by5.ca/virtual-and-hybrid-events/">
            5by5 virtual and hybrid events
          </a>
          .
        </p>
        <p>Concept by Abdullahi Afolabi. Sample data. Not affiliated with 5by5.</p>
      </div>
    </footer>
  );
}
