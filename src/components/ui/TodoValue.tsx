/**
 * Placeholder for data the company has not supplied yet.
 * Development: amber dashed badge "TODO: <label>". Production: renders `fallback` (default nothing).
 * The prebuild check (scripts/check-todos.ts) fails production deploys while TODOs remain.
 */
export function TodoValue({
  label,
  fallback = null,
  prefix,
}: {
  label: string;
  fallback?: React.ReactNode;
  /** Text shown before the badge (development only), e.g. ", " after the city name. */
  prefix?: string;
}) {
  if (process.env.NODE_ENV === 'production') return <>{fallback}</>;
  return (
    <>
      {prefix}
      <span
        data-todo={label}
        style={{
          display: 'inline-block',
          border: '1.5px dashed #F5A524',
          color: '#F5A524',
          background: 'rgba(245,165,36,.08)',
          borderRadius: 6,
          padding: '1px 8px',
          fontSize: '0.8125rem',
          fontWeight: 600,
          fontFamily: 'monospace',
          letterSpacing: 0,
          textTransform: 'none',
        }}
      >
        TODO: {label}
      </span>
    </>
  );
}
