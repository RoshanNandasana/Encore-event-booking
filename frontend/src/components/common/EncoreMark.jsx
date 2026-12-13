export default function EncoreMark({ size = 'md' }) {
  const iconSize = size === 'lg' ? { width: 40, height: 28 } : { width: 34, height: 24 };
  const textSize = size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize.width}
        height={iconSize.height}
        viewBox="0 0 40 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="-rotate-12 drop-shadow-[0_6px_16px_rgba(255,75,85,0.45)]"
        aria-hidden="true"
      >
        <path
          d="M4 0H36C38.2091 0 40 1.79086 40 4V9.5C37.5147 9.5 35.5 11.5147 35.5 14C35.5 16.4853 37.5147 18.5 40 18.5V24C40 26.2091 38.2091 28 36 28H4C1.79086 28 0 26.2091 0 24V18.5C2.48528 18.5 4.5 16.4853 4.5 14C4.5 11.5147 2.48528 9.5 0 9.5V4C0 1.79086 1.79086 0 4 0Z"
          fill="#FF525B"
        />
        <path
          d="M15.2 20V8H24.6V10.7H18.4V12.7H23.8V15.3H18.4V17.3H24.8V20H15.2Z"
          fill="#0B0A0D"
        />
      </svg>
      <span className={`${textSize} font-extrabold tracking-tight text-white`}>Encore</span>
    </span>
  );
}
