export function TabView({ text, label = 'Tablature' }: { text: string; label?: string }) {
  return (
    <pre className="tab-view" aria-label={label} tabIndex={0}>
      {text}
    </pre>
  );
}
