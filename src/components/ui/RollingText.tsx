type RollingTextProps = {
  text: string;
  className?: string;
};

/**
 * Pure CSS dual-slot kinetic rolling text.
 * Wrap inside a `.roll-trigger` or `.group` interactive element.
 * Runs exclusively on the compositor (`transform: translate3d`) with zero JS listeners or rAF.
 */
export function RollingText({ text, className = '' }: RollingTextProps) {
  return (
    <span className={`roll-text ${className}`}>
      <span className="roll-text-slot roll-text-slot-primary">{text}</span>
      <span aria-hidden="true" className="roll-text-slot roll-text-slot-clone">
        {text}
      </span>
    </span>
  );
}
