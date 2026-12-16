import type { ButtonHTMLAttributes, Ref } from 'react';

export type DireccionNavButton = 'Previous' | 'Next';
export type EstadoNavButton = 'Default' | 'Hover' | 'Focus' | 'Disabled';

export interface CalendarNavButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Propiedad «Dirección» en Figma. */
  Dirección: DireccionNavButton;
  /** Propiedad «Estado» en Figma. Hover y Focus también se activan de verdad con el ratón y el teclado. */
  Estado?: EstadoNavButton;
  ref?: Ref<HTMLButtonElement>;
}

// Trazos exactos de los iconos «Icono mes anterior» / «Icono mes siguiente» de Figma.
// El color sale de `currentColor` para que lo gobiernen los tokens.
const TRAZO: Record<DireccionNavButton, string> = {
  Previous: 'M12.5 4L6.5 10L12.5 16',
  Next: 'M7.5 4L13.5 10L7.5 16',
};

const NOMBRE: Record<DireccionNavButton, string> = {
  Previous: 'Mes anterior',
  Next: 'Mes siguiente',
};

/** Botón de mes anterior/siguiente. Deshabilitado con `aria-disabled` para seguir siendo enfocable. */
export function CalendarNavButton({
  Dirección,
  Estado = 'Default',
  onClick,
  className,
  ref,
  ...resto
}: CalendarNavButtonProps) {
  const deshabilitado = Estado === 'Disabled';

  return (
    <button
      ref={ref}
      type="button"
      className={['calendar-nav', className].filter(Boolean).join(' ')}
      data-estado={Estado}
      aria-label={NOMBRE[Dirección]}
      aria-disabled={deshabilitado ? true : undefined}
      onClick={(evento) => {
        if (!deshabilitado) onClick?.(evento);
      }}
      {...resto}
    >
      <svg
        className="calendar-nav__icono"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d={TRAZO[Dirección]}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
