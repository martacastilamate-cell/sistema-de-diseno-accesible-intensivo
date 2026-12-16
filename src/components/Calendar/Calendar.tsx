import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import './Calendar.css';
import { CalendarDay, type EstadoDia } from './CalendarDay';
import { CalendarNavButton } from './CalendarNavButton';
import {
  aISO,
  diasDeLaSemana,
  domingoDe,
  fechaLarga,
  lunesDe,
  mismoDia,
  mismoMes,
  primerDiaDelMes,
  semanasDelMes,
  soloFecha,
  sumarDias,
  sumarMeses,
  tituloDelMes,
  ultimoDiaDelMes,
} from './fechas';

export interface Rango {
  inicio: Date | null;
  fin: Date | null;
}

export interface CalendarProps {
  /** Nombre accesible del calendario. */
  etiqueta?: string;
  /** Rango elegido (modo controlado). */
  valor?: Rango;
  /** Rango inicial (modo no controlado). */
  valorInicial?: Rango;
  /** Se llama al fijar la entrada y al fijar la salida. */
  onChange?: (rango: Rango) => void;
  /** Mes que se muestra al empezar. Por defecto, el de la entrada o el de hoy. */
  mesInicial?: Date;
  /** Fecha de «hoy». Por defecto, la del sistema. */
  hoy?: Date;
  /** Primer día elegible; los anteriores se muestran deshabilitados. */
  fechaMinima?: Date;
  /** Último día elegible; los posteriores se muestran deshabilitados. */
  fechaMaxima?: Date;
  /** Se llama con Esc, para que quien lo use cierre el calendario y devuelva el foco. */
  onCerrar?: () => void;
}

const VACIO: Rango = { inicio: null, fin: null };

function focoInicial(mes: Date, rango: Rango, hoy: Date): Date {
  if (rango.inicio && mismoMes(rango.inicio, mes)) return rango.inicio;
  if (mismoMes(hoy, mes)) return hoy;
  return primerDiaDelMes(mes);
}

/** Calendario mensual para elegir un rango de fechas (entrada y salida), con teclado y lector de pantalla. */
export function Calendar({
  etiqueta = 'Elegir fechas',
  valor,
  valorInicial = VACIO,
  onChange,
  mesInicial,
  hoy: hoyProp,
  fechaMinima,
  fechaMaxima,
  onCerrar,
}: CalendarProps) {
  const idTitulo = useId();
  const [hoyDelSistema] = useState(() => soloFecha(new Date()));
  const hoy = hoyProp ? soloFecha(hoyProp) : hoyDelSistema;
  const minima = fechaMinima ? soloFecha(fechaMinima) : null;
  const maxima = fechaMaxima ? soloFecha(fechaMaxima) : null;

  const [rangoInterno, setRangoInterno] = useState<Rango>(valorInicial);
  const rango = valor ?? rangoInterno;

  const [mes, setMes] = useState<Date>(() =>
    primerDiaDelMes(mesInicial ?? rango.inicio ?? hoy),
  );
  const [foco, setFoco] = useState<Date>(() =>
    focoInicial(primerDiaDelMes(mesInicial ?? rango.inicio ?? hoy), rango, hoy),
  );
  const [anuncio, setAnuncio] = useState('');

  const tabla = useRef<HTMLTableElement>(null);
  const moverFoco = useRef(false);

  useEffect(() => {
    if (!moverFoco.current) return;
    moverFoco.current = false;
    tabla.current?.querySelector<HTMLElement>(`[data-fecha="${aISO(foco)}"]`)?.focus();
  }, [foco, mes]);

  const deshabilitada = (fecha: Date) =>
    (minima !== null && fecha < minima) || (maxima !== null && fecha > maxima);

  const anteriorDeshabilitado = minima !== null && ultimoDiaDelMes(sumarMeses(mes, -1)) < minima;
  const siguienteDeshabilitado = maxima !== null && primerDiaDelMes(sumarMeses(mes, 1)) > maxima;

  function irA(fecha: Date, conFoco: boolean) {
    moverFoco.current = conFoco;
    setFoco(fecha);
    if (!mismoMes(fecha, mes)) setMes(primerDiaDelMes(fecha));
  }

  function cambiarMes(delta: number) {
    const destino = sumarMeses(foco, delta);
    setMes(primerDiaDelMes(destino));
    setFoco(destino);
  }

  function elegir(fecha: Date) {
    const { inicio, fin } = rango;
    let nuevo: Rango;
    if (!inicio || fin || fecha < inicio) {
      nuevo = { inicio: fecha, fin: null };
      setAnuncio(`Entrada: ${fechaLarga(fecha)}`);
    } else if (mismoDia(fecha, inicio)) {
      return;
    } else {
      nuevo = { inicio, fin: fecha };
      setAnuncio(`Salida: ${fechaLarga(fecha)}`);
    }
    if (valor === undefined) setRangoInterno(nuevo);
    onChange?.(nuevo);
  }

  function activar(fecha: Date) {
    if (deshabilitada(fecha)) return;
    if (!mismoMes(fecha, mes)) {
      irA(fecha, true); // un día de otro mes cambia de mes, no elige
      return;
    }
    elegir(fecha);
  }

  function alPulsar(evento: KeyboardEvent<HTMLTableElement>) {
    const sinModificador = !evento.ctrlKey && !evento.altKey && !evento.metaKey;
    if (!sinModificador) return;

    let destino: Date | null = null;
    switch (evento.key) {
      case 'ArrowLeft':
        destino = sumarDias(foco, -1);
        break;
      case 'ArrowRight':
        destino = sumarDias(foco, 1);
        break;
      case 'ArrowUp':
        destino = sumarDias(foco, -7);
        break;
      case 'ArrowDown':
        destino = sumarDias(foco, 7);
        break;
      case 'Home':
        destino = lunesDe(foco);
        break;
      case 'End':
        destino = domingoDe(foco);
        break;
      case 'PageUp':
        destino = sumarMeses(foco, evento.shiftKey ? -12 : -1);
        break;
      case 'PageDown':
        destino = sumarMeses(foco, evento.shiftKey ? 12 : 1);
        break;
      case 'Enter':
      case ' ':
        evento.preventDefault();
        activar(foco);
        return;
      case 'Escape':
        evento.preventDefault();
        onCerrar?.();
        return;
      default:
        return;
    }
    evento.preventDefault();
    irA(destino, true);
  }

  function estadoDe(fecha: Date): EstadoDia {
    if (deshabilitada(fecha)) return 'Disabled';
    if (mismoDia(fecha, rango.inicio) || mismoDia(fecha, rango.fin)) return 'Selected';
    if (rango.inicio && rango.fin && fecha > rango.inicio && fecha < rango.fin) return 'In range';
    if (!mismoMes(fecha, mes)) return 'Outside month';
    if (mismoDia(fecha, hoy)) return 'Today';
    return 'Default';
  }

  function nombreDe(fecha: Date): string {
    let nombre = fechaLarga(fecha);
    if (mismoDia(fecha, rango.inicio)) nombre += ', entrada';
    else if (mismoDia(fecha, rango.fin)) nombre += ', salida';
    else if (estadoDe(fecha) === 'In range') nombre += ', dentro del rango';
    return nombre;
  }

  const cabeceras = diasDeLaSemana();

  return (
    <div className="calendar" role="group" aria-label={etiqueta}>
      <div className="calendar__cabecera">
        <CalendarNavButton
          Dirección="Previous"
          Estado={anteriorDeshabilitado ? 'Disabled' : 'Default'}
          onClick={() => cambiarMes(-1)}
        />
        <h2 id={idTitulo} className="calendar__titulo" aria-live="polite">
          {tituloDelMes(mes)}
        </h2>
        <CalendarNavButton
          Dirección="Next"
          Estado={siguienteDeshabilitado ? 'Disabled' : 'Default'}
          onClick={() => cambiarMes(1)}
        />
      </div>

      <table
        ref={tabla}
        className="calendar__cuadricula"
        role="grid"
        aria-labelledby={idTitulo}
        onKeyDown={alPulsar}
      >
        <thead>
          <tr>
            {cabeceras.map(({ corto, largo }) => (
              <th key={largo} scope="col" abbr={largo} className="calendar__dia-semana">
                {corto}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {semanasDelMes(mes).map((semana) => (
            <tr key={aISO(semana[0])}>
              {semana.map((fecha) => (
                <CalendarDay
                  key={aISO(fecha)}
                  Día={fecha.getDate()}
                  Estado={estadoDe(fecha)}
                  esHoy={mismoDia(fecha, hoy)}
                  fecha={aISO(fecha)}
                  tabIndex={mismoDia(fecha, foco) ? 0 : -1}
                  aria-label={nombreDe(fecha)}
                  onClick={() => activar(fecha)}
                  onFocus={() => {
                    if (mismoMes(fecha, mes)) setFoco(fecha);
                  }}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="calendar__anuncio" role="status">
        {anuncio}
      </div>
    </div>
  );
}
