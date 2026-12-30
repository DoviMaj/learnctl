export function Meter({ value, max }: { value: number; max: number }) {
  return (
    <span className="meter" role="img" aria-label={`${value} of ${max}`}>
      <i style={{ width: `${(100 * value) / max}%` }} />
    </span>
  );
}
