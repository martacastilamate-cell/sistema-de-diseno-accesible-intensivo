import type { HTMLAttributes, Ref } from 'react';

/** Valores de la propiedad «Estado» de Calendar/Day en Figma. */
export type EstadoDia =
  | 'Default'
  | 'Hover'
  | 'Focus'
  | 'Today'
  | 'Selected'
  | 'Selected Focus'
  | 'In range'
  | 'Outside month'
  | 'Disabled';

export interface CalendarDayProps
  extends Omit<HTMLAttributes<HTMLTableCellElement>, 'children'> {
  /** Texto del día (propiedad de texto «Día» en Figma). */
  Día: string | number;
  /** Variante visual (propiedad «Estado» en Figma). Hover y Focus también se activan de verdad con el ratón y el teclado. */
  Estado?: EstadoDia;
  /** Marca el día de hoy con `aria-current="date"`, aunque el estado visual sea otro. */
  esHoy?: boolean;
  /** Fecha ISO (aaaa-mm-dd) que representa la celda. */
  fecha?: string;
  ref?: Ref<HTMLTableCellElement>;
}

const SELECCIONADOS: EstadoDia[] = ['Selected', 'Selected Focus', 'In range'];

/** Celda de día de la cuadrícula. Debe vivir dentro de `<tr>` en una `<table role="grid">`. */
export function CalendarDay({
  Día,
  Estado = 'Default',
  esHoy = Estado === 'Today',
  fecha,
  className,
  ref,
  ...resto
}: CalendarDayProps) {
  const deshabilitado = Estado === 'Disabled';
  const seleccionado = SELECCIONADOS.includes(Estado);

  return (
    <td
      ref={ref}
      className={['calendar-day', className].filter(Boolean).join(' ')}
      data-estado={Estado}
      data-fecha={fecha}
      aria-selected={seleccionado ? true : undefined}
      aria-current={esHoy ? 'date' : undefined}
      aria-disabled={deshabilitado ? true : undefined}
      {...resto}
    >
      {Día}
    </td>
  );
}
