import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/** Icônes en SVG à trait, en currentColor : pas de police d'icônes à charger. */
function Icon({ children, className = "size-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}

export const SearchIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </Icon>
);

export const ArrowLeftIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M19 12H5m6-6-6 6 6 6" />
  </Icon>
);

export const ChevronLeftIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m15 6-6 6 6 6" />
  </Icon>
);

export const ChevronRightIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m9 6 6 6-6 6" />
  </Icon>
);

export const CloseIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7 7l10 10M17 7 7 17" />
  </Icon>
);

export const LockIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="5" y="11" width="14" height="9" rx="1.5" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Icon>
);

export const CopyIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="9" y="9" width="11" height="11" rx="1.5" />
    <path d="M5 15V5.5A1.5 1.5 0 0 1 6.5 4H15" />
  </Icon>
);

export const CheckIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icon>
);

export const BookmarkIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7 4h10v16l-5-3.5L7 20z" />
  </Icon>
);

export const BookmarkCheckIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7 4h10v16l-5-3.5L7 20z" fill="currentColor" fillOpacity={0.15} />
    <path d="m9.5 10 2 2 3.5-3.5" />
  </Icon>
);

export const AlertIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5v5.5m0 3v.01" />
  </Icon>
);

/** Le logo (piste D « balayage plein ») : un faisceau en aplat dans un cercle, lisible même en 16 px. */
export const RadarMark = ({ className = "size-4", ...props }: IconProps) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className={className} {...props}>
    <circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" strokeWidth={3.5} />
    <path d="M24 24 24 6A18 18 0 0 1 39.6 15Z" fill="currentColor" />
    <rect x="13" y="28" width="5" height="5" fill="currentColor" />
  </svg>
);
