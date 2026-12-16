import {
  useEffect,
  useId,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import iconoLupa from './assets/icono-lupa.svg';
import iconoAlerta from './assets/icono-alerta.svg';
import './SearchField.css';

/**
 * En Figma «Estado» tiene seis valores. Hover y Foco no son props: los dan `:hover` y
 * `:focus-visible` de verdad. «Con valor» tampoco: sale de que `Valor` no esté vacío.
 */
export type EstadoSearchField = 'Reposo' | 'Error' | 'Deshabilitado';

export interface SearchFieldProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'value' | 'defaultValue' | 'onChange' | 'disabled' | 'readOnly' | 'placeholder' | 'children'
  > {
  /** Propiedad «Estado» en Figma (solo Reposo, Error y Deshabilitado; ver `EstadoSearchField`). */
  Estado?: EstadoSearchField;
  /** Propiedad de texto «Etiqueta» en Figma. Etiqueta visible y nombre accesible del campo. */
  Etiqueta?: string;
  /** Propiedad de texto «Valor» en Figma: el texto escrito. Vacío muestra el `Placeholder`. */
  Valor?: string;
  /** Propiedad «Icono» en Figma: el contenido del botón de icono. Por defecto, la lupa. */
  Icono?: ReactNode;
  /** Propiedad de texto «Mensaje de error» en Figma. Solo se ve con `Estado="Error"`. */
  'Mensaje de error'?: string;
  /** Texto de ejemplo del campo vacío. En Figma es el `Valor` de Reposo, Hover y Foco. */
  Placeholder?: string;
  /** Nombre accesible del botón de icono («Buscar destino», «Abrir calendario de entrada»…). */
  EtiquetaDelBoton?: string;
  /** Si se da, el campo es un combobox con lista de sugerencias (patrón Combobox de la APG). */
  Sugerencias?: string[];
  /** Añade «(obligatorio)» a la etiqueta y `aria-required`. */
  Obligatorio?: boolean;
  /** Se llama con cada cambio de texto y al elegir una sugerencia. */
  onValorChange?: (valor: string) => void;
  /** Se llama al pulsar el botón de icono con ratón o con el dedo. */
  onBotonClick?: () => void;
  ref?: Ref<HTMLInputElement>;
}

const sinAcentos = (texto: string) =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Campo del buscador (Figma: Search/Field): etiqueta visible, campo de texto y botón de icono.
 * Con `Sugerencias` es un combobox editable con autocompletado de lista y selección manual
 * (APG: Combobox, «list autocomplete with manual selection»). El foco DOM no sale del input;
 * la opción activa se indica con `aria-activedescendant`.
 * Deshabilitado usa `aria-disabled` + `readOnly` (como el Button): sigue enfocable y no cambia.
 */
export function SearchField({
  Estado = 'Reposo',
  Etiqueta = 'Destino',
  Valor = '',
  Icono = null,
  'Mensaje de error': mensajeDeError = 'Escribe un destino de la lista.',
  Placeholder = 'Introduce tu destino',
  EtiquetaDelBoton = 'Buscar destino',
  Sugerencias,
  Obligatorio = false,
  onValorChange,
  onBotonClick,
  className,
  ref,
  ...resto
}: SearchFieldProps) {
  const idCampo = useId();
  const idLista = `${idCampo}-lista`;
  const idError = `${idCampo}-error`;
  const idOpcion = (i: number) => `${idCampo}-opcion-${i}`;

  const inactivo = Estado === 'Deshabilitado';
  const conError = Estado === 'Error';
  const esCombobox = Sugerencias !== undefined;

  const [valor, setValor] = useState(Valor);
  const [valorDePropiedad, setValorDePropiedad] = useState(Valor);
  if (Valor !== valorDePropiedad) {
    setValorDePropiedad(Valor);
    setValor(Valor);
  }

  const [abierta, setAbierta] = useState(false);
  const [activa, setActiva] = useState(-1);

  const opciones = esCombobox
    ? Sugerencias.filter((s) => sinAcentos(s).includes(sinAcentos(valor)))
    : [];
  const visible = esCombobox && abierta && opciones.length > 0;

  useEffect(() => {
    if (activa >= 0) {
      document.getElementById(`${idCampo}-opcion-${activa}`)?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [activa, idCampo]);

  const cerrar = () => {
    setAbierta(false);
    setActiva(-1);
  };

  const cambiar = (nuevo: string) => {
    setValor(nuevo);
    onValorChange?.(nuevo);
  };

  const elegir = (opcion: string) => {
    cambiar(opcion);
    cerrar();
  };

  const alPulsarTecla = (evento: KeyboardEvent<HTMLInputElement>) => {
    if (!esCombobox || inactivo) return;
    const n = opciones.length;
    switch (evento.key) {
      case 'ArrowDown':
        evento.preventDefault();
        if (evento.altKey) {
          setAbierta(true); // Alt+↓: abre sin mover el foco visual
        } else if (!visible) {
          setAbierta(true);
          setActiva(n > 0 ? 0 : -1);
        } else {
          setActiva((activa + 1) % n);
        }
        break;
      case 'ArrowUp':
        evento.preventDefault();
        if (evento.altKey) {
          cerrar(); // Alt+↑: cierra
        } else if (!visible) {
          setAbierta(true);
          setActiva(n - 1);
        } else {
          setActiva(activa <= 0 ? n - 1 : activa - 1);
        }
        break;
      case 'Enter':
        if (visible) {
          evento.preventDefault(); // con la lista abierta no envía el formulario
          if (activa >= 0) elegir(opciones[activa]);
          else cerrar();
        }
        break;
      case 'Escape':
        if (abierta) {
          evento.preventDefault();
          evento.stopPropagation(); // que no cierre un contenedor (calendario, diálogo…)
          cerrar();
        }
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
      case 'Home':
      case 'End':
        setActiva(-1); // el foco visual vuelve al input; el cursor se mueve de forma nativa
        break;
    }
  };

  const anuncio = !esCombobox || !abierta
    ? ''
    : opciones.length === 0
      ? 'Sin sugerencias'
      : opciones.length === 1
        ? '1 sugerencia disponible'
        : `${opciones.length} sugerencias disponibles`;

  const hayValor = valor !== '';

  return (
    <div
      className={['search-field', className].filter(Boolean).join(' ')}
      data-estado={Estado}
      data-con-valor={hayValor ? '' : undefined}
    >
      <label className="search-field__etiqueta" htmlFor={idCampo}>
        {Etiqueta}
        {Obligatorio ? ' (obligatorio)' : ''}
      </label>

      <div className="search-field__zona">
        <div className="search-field__campo">
          <input
            ref={ref}
            id={idCampo}
            type="text"
            className="search-field__input"
            value={valor}
            placeholder={Placeholder}
            readOnly={inactivo}
            aria-disabled={inactivo ? true : undefined}
            aria-required={Obligatorio ? true : undefined}
            aria-invalid={conError ? true : undefined}
            aria-describedby={conError ? idError : undefined}
            autoComplete={esCombobox ? 'off' : resto.autoComplete}
            {...(esCombobox
              ? {
                  role: 'combobox',
                  'aria-autocomplete': 'list' as const,
                  'aria-controls': idLista,
                  'aria-expanded': visible,
                  'aria-activedescendant': visible && activa >= 0 ? idOpcion(activa) : undefined,
                }
              : {})}
            {...resto}
            onChange={(evento) => {
              cambiar(evento.target.value);
              if (esCombobox) {
                setAbierta(evento.target.value !== '');
                setActiva(-1);
              }
            }}
            onKeyDown={(evento) => {
              resto.onKeyDown?.(evento);
              if (!evento.defaultPrevented) alPulsarTecla(evento);
            }}
            onBlur={(evento) => {
              resto.onBlur?.(evento);
              if (esCombobox) cerrar();
            }}
          />
          <button
            type="button"
            className="search-field__boton"
            aria-label={EtiquetaDelBoton}
            aria-disabled={inactivo ? true : undefined}
            tabIndex={-1}
            onClick={() => {
              if (!inactivo) onBotonClick?.();
            }}
          >
            {Icono ?? <img className="search-field__icono" src={iconoLupa} alt="" />}
          </button>
        </div>

        {esCombobox && (
          <ul
            id={idLista}
            role="listbox"
            aria-label={`Sugerencias de ${Etiqueta.toLowerCase()}`}
            className="search-field__lista"
            hidden={!visible}
          >
            {opciones.map((opcion, i) => (
              <li
                key={opcion}
                id={idOpcion(i)}
                role="option"
                aria-selected={i === activa}
                className="search-field__opcion"
                // mousedown no debe quitar el foco al input; el clic elige.
                onMouseDown={(evento) => evento.preventDefault()}
                onClick={() => elegir(opcion)}
              >
                {opcion}
              </li>
            ))}
          </ul>
        )}
      </div>

      {conError && (
        <div id={idError} role="alert" className="search-field__error">
          <img className="search-field__icono" src={iconoAlerta} alt="" />
          <span>{mensajeDeError}</span>
        </div>
      )}

      {esCombobox && (
        <span role="status" className="search-field__anuncio">
          {anuncio}
        </span>
      )}
    </div>
  );
}
