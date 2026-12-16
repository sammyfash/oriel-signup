// Oriel mark: an arched oriel window, with the inner wall shaded to show depth.
export function Logo({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path fillRule="evenodd" d="M4 30V15C4 8.4 9.4 3 16 3s12 5.4 12 12v15zM11.5 30h13V16.5a6.5 6.5 0 0 0-13 0z" fill="var(--color-accent)" />
      <path d="M11.5 30V16.5a6.5 6.5 0 0 1 3-5.5V30z" fill="#9E3417" />
    </svg>
  );
}
