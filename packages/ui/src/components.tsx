import type { ReactNode } from "react";

interface PhoneShellProps {
  children: ReactNode;
}

export function PhoneShell({ children }: PhoneShellProps) {
  return (
    <main className="kl-shell">{children}</main>
  );
}

interface BackButtonProps {
  onClick: () => void;
  label?: string;
}

export function BackButton({ onClick, label = "Back" }: BackButtonProps) {
  return (
    <button className="kl-back" type="button" onClick={onClick} aria-label={label}>
      ‹
    </button>
  );
}

interface LearningIconProps {
  text?: string;
  imageUrl?: string;
  label: string;
}

export function LearningIcon({ text, imageUrl, label }: LearningIconProps) {
  if (imageUrl) {
    return <img src={imageUrl} alt={label} style={{ width: 72, height: 72, objectFit: "contain" }} />;
  }

  return <div className="kl-icon" aria-hidden="true">{text}</div>;
}
