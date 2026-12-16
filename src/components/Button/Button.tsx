import type { ButtonHTMLAttributes, Ref } from 'react';
import spinnerPrimario from './assets/indicador-carga-primario.svg';
import spinnerSecundario from './assets/indicador-carga-secundario.svg';
import './Button.css';

export type JerarquiaButton = 'Primario' | 'Secundario';
export type TamanoButton = 'Pequeño' | 'Medio' | 'Grande';
/**
 * En Figma «Estado» tiene cinco valores. Hover y Foco no son props: los dan `:hover` y
 * `:focus-visible` de verdad. Aquí solo van los estados que cambian el comportamiento.
 */
export type EstadoButton = 'Reposo' | 'Deshabilitado' | 'Cargando';

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Propiedad «Jerarquía» en Figma. */
  Jerarquía?: JerarquiaButton;
  /** Propiedad «Tamaño» en Figma. */
  Tamaño?: TamanoButton;
  /** Propiedad «Estado» en Figma (solo Reposo, Deshabilitado y Cargando; ver `EstadoButton`). */
  Estado?: EstadoButton;
  /** Propiedad de texto «Texto» en Figma. Es también el nombre accesible. */
  Texto?: string;
  ref?: Ref<HTMLButtonElement>;
}

const TEXTO_CARGANDO = 'Cargando…';

/**
 * Botón (Figma: Button). Elemento nativo `<button>`.
 * Deshabilitado y Cargando usan `aria-disabled` (patrón Button de la APG): el botón
 * sigue siendo enfocable y no ejecuta la acción. Cargando añade `aria-busy`.
 */
export function Button({
  Jerarquía = 'Primario',
  Tamaño = 'Pequeño',
  Estado = 'Reposo',
  Texto = 'Buscar hoteles',
  onClick,
  className,
  type = 'button',
  ref,
  ...resto
}: ButtonProps) {
  const cargando = Estado === 'Cargando';
  const inactivo = Estado === 'Deshabilitado' || cargando;

  return (
    <>
      <button
        ref={ref}
        type={type}
        className={['button', className].filter(Boolean).join(' ')}
        data-jerarquia={Jerarquía}
        data-tamano={Tamaño}
        data-estado={Estado}
        aria-disabled={inactivo ? true : undefined}
        aria-busy={cargando ? true : undefined}
        onClick={(evento) => {
          if (inactivo) {
            evento.preventDefault();
            return;
          }
          onClick?.(evento);
        }}
        {...resto}
      >
        {cargando && (
          <img
            className="button__indicador"
            src={Jerarquía === 'Primario' ? spinnerPrimario : spinnerSecundario}
            alt=""
          />
        )}
        <span className="button__texto">{cargando ? TEXTO_CARGANDO : Texto}</span>
      </button>
      {/* Región viva fuera del botón: anuncia la carga sin depender de que el lector lea el cambio de nombre. */}
      <span role="status" className="button__anuncio">
        {cargando ? TEXTO_CARGANDO : ''}
      </span>
    </>
  );
}
