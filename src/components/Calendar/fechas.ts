/** Utilidades de fechas locales (sin zona horaria, sin dependencias). */

const LOCALE = 'es-ES';

export function aISO(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

export function desdeISO(iso: string): Date {
  const [anio, mes, dia] = iso.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

export function soloFecha(fecha: Date): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
}

export function primerDiaDelMes(fecha: Date): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), 1);
}

export function ultimoDiaDelMes(fecha: Date): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0);
}

export function sumarDias(fecha: Date, dias: number): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + dias);
}

/** Suma meses conservando el día; si no existe, usa el último día del mes de destino. */
export function sumarMeses(fecha: Date, meses: number): Date {
  const destino = new Date(fecha.getFullYear(), fecha.getMonth() + meses, 1);
  const ultimo = ultimoDiaDelMes(destino).getDate();
  return new Date(destino.getFullYear(), destino.getMonth(), Math.min(fecha.getDate(), ultimo));
}

export function mismoDia(a: Date | null | undefined, b: Date | null | undefined): boolean {
  return !!a && !!b && aISO(a) === aISO(b);
}

export function mismoMes(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/** Lunes de la semana que contiene la fecha (la semana empieza en lunes). */
export function lunesDe(fecha: Date): Date {
  const desfase = (fecha.getDay() + 6) % 7;
  return sumarDias(fecha, -desfase);
}

export function domingoDe(fecha: Date): Date {
  return sumarDias(lunesDe(fecha), 6);
}

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** «Diciembre 2026» */
export function tituloDelMes(fecha: Date): string {
  const mes = new Intl.DateTimeFormat(LOCALE, { month: 'long' }).format(fecha);
  return `${capitalizar(mes)} ${fecha.getFullYear()}`;
}

/** «miércoles, 9 de diciembre de 2026» */
export function fechaLarga(fecha: Date): string {
  return new Intl.DateTimeFormat(LOCALE, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(fecha);
}

/** Cabeceras lun…dom con su nombre completo para `abbr`. */
export function diasDeLaSemana(): { corto: string; largo: string }[] {
  const lunes = new Date(2024, 0, 1); // 1 de enero de 2024 fue lunes
  return Array.from({ length: 7 }, (_, i) => {
    const dia = sumarDias(lunes, i);
    return {
      corto: new Intl.DateTimeFormat(LOCALE, { weekday: 'short' }).format(dia).replace('.', ''),
      largo: new Intl.DateTimeFormat(LOCALE, { weekday: 'long' }).format(dia),
    };
  });
}

/** Las 6 semanas (42 días) que se muestran para un mes, empezando en lunes. */
export function semanasDelMes(mes: Date): Date[][] {
  const inicio = lunesDe(primerDiaDelMes(mes));
  return Array.from({ length: 6 }, (_, semana) =>
    Array.from({ length: 7 }, (_, dia) => sumarDias(inicio, semana * 7 + dia)),
  );
}
