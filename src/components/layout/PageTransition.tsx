import { ViewTransition, type ReactNode } from "react";

/**
 * Fondu en quelques pas entre deux pages (CSS : ::view-transition-*(.page-in/.page-out)).
 * À mettre autour de chaque page : les layouts persistent, enter et exit n'y jouent jamais.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
