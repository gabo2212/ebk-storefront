export function Slot({ children = "Placeholder" }: { children?: string }) {
  return (
    <span className="slot" lang="en">
      {children}
    </span>
  );
}
