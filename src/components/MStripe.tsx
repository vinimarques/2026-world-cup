/** The 4px BMW-M tricolor divider (light blue -> dark blue -> red). */
export function MStripe({ className }: { className?: string }) {
  return <div className={`m-stripe${className ? ` ${className}` : ''}`} aria-hidden="true" />;
}
