import type { SVGProps } from "react";

export function SolarCalcLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 4V2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M12 22v-2" />
      <path d="m19.07 4.93-1.41 1.41" />
      <path d="M22 12h-2" />
      <path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z" />
      <path d="M12 14v-4" />
      <path d="M9 12h6" />
    </svg>
  );
}
