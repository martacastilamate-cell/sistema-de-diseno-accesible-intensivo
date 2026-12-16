import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { Calendar } from './Calendar';

// Fechas fijas para que las historias y las pruebas no dependan del día en que se ejecuten.
const HOY = new Date(2026, 11, 9); // miércoles, 9 de diciembre de 2026
const MES = new Date(2026, 11, 1);
const MINIMA = new Date(2026, 11, 9);

const meta = preview.meta({
  title: 'Componentes/Calendar/Month',
  component: Calendar,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' },
  },
  args: {
    etiqueta: 'Elegir fechas',
    hoy: HOY,
    mesInicial: MES,
    fechaMinima: MINIMA,
    onChange: fn(),
    onCerrar: fn(),
  },
  argTypes: {
    etiqueta: { description: 'Nombre accesible del calendario.' },
    valor: { control: false, description: 'Rango elegido (modo controlado).' },
    valorInicial: { control: false, description: 'Rango inicial (modo no controlado).' },
    onChange: { description: 'Se llama al fijar la entrada y al fijar la salida.' },
    mesInicial: { control: 'date', description: 'Mes que se muestra al empezar.' },
    hoy: { control: 'date', description: 'Fecha de «hoy».' },
    fechaMinima: { control: 'date', description: 'Primer día elegible.' },
    fechaMaxima: { control: 'date', description: 'Último día elegible.' },
    onCerrar: { description: 'Se llama con Esc para que quien lo use cierre el calendario.' },
  },
});

/** Busca una celda por el comienzo de su nombre accesible. */
const celda = (canvas: { getByLabelText: (texto: RegExp) => HTMLElement }, nombre: string) =>
  canvas.getByLabelText(new RegExp(`^${nombre}`));

/** Tab, Tab, Tab: mes anterior → mes siguiente → cuadrícula. */
async function entrarEnLaCuadricula(userEvent: { tab: () => Promise<void> }) {
  await userEvent.tab();
  await userEvent.tab();
  await userEvent.tab();
}

// ── Ejemplo de Figma: entrada 9 y salida 10 de diciembre ─────────────
export const Rango = meta.story({
  name: 'Rango (9 y 10 de diciembre)',
  args: { valorInicial: { inicio: new Date(2026, 11, 9), fin: new Date(2026, 11, 10) } },
  play: async ({ canvas }) => {
    await expect(celda(canvas, 'miércoles, 9 de diciembre de 2026')).toHaveAttribute('aria-selected', 'true');
    await expect(celda(canvas, 'jueves, 10 de diciembre de 2026')).toHaveAttribute('aria-selected', 'true');
    await expect(celda(canvas, 'miércoles, 9 de diciembre de 2026')).toHaveAccessibleName(/entrada/);
    await expect(celda(canvas, 'jueves, 10 de diciembre de 2026')).toHaveAccessibleName(/salida/);
  },
});

export const SinSeleccion = meta.story({
  name: 'Sin selección',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Diciembre 2026' })).toBeInTheDocument();
    await expect(celda(canvas, 'miércoles, 9 de diciembre de 2026')).toHaveAttribute('aria-current', 'date');
  },
});

export const EnRango = meta.story({
  name: 'Con días dentro del rango',
  args: { valorInicial: { inicio: new Date(2026, 11, 14), fin: new Date(2026, 11, 18) } },
  play: async ({ canvas }) => {
    await expect(celda(canvas, 'jueves, 17 de diciembre de 2026')).toHaveAccessibleName(/dentro del rango/);
  },
});

// ── Teclado (una historia por cada fila de la ficha a11y) ────────────
export const TabEntraEnLaCuadricula = meta.story({
  name: 'Teclado · Tab (un único tab stop)',
  play: async ({ canvas, userEvent }) => {
    await entrarEnLaCuadricula(userEvent);
    await expect(celda(canvas, 'miércoles, 9 de diciembre de 2026')).toHaveFocus();
    await userEvent.tab();
    await expect(celda(canvas, 'miércoles, 9 de diciembre de 2026')).not.toHaveFocus();
  },
});

export const FlechasHorizontales = meta.story({
  name: 'Teclado · ← →  día anterior / siguiente',
  play: async ({ canvas, userEvent }) => {
    await entrarEnLaCuadricula(userEvent);
    await userEvent.keyboard('{ArrowRight}');
    await expect(celda(canvas, 'jueves, 10 de diciembre de 2026')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect(celda(canvas, 'martes, 8 de diciembre de 2026')).toHaveFocus();
  },
});

export const FlechasVerticales = meta.story({
  name: 'Teclado · ↑ ↓  semana anterior / siguiente',
  play: async ({ canvas, userEvent }) => {
    await entrarEnLaCuadricula(userEvent);
    await userEvent.keyboard('{ArrowDown}');
    await expect(celda(canvas, 'miércoles, 16 de diciembre de 2026')).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    await expect(celda(canvas, 'miércoles, 2 de diciembre de 2026')).toHaveFocus();
  },
});

export const InicioYFin = meta.story({
  name: 'Teclado · Inicio / Fin  de la semana',
  play: async ({ canvas, userEvent }) => {
    await entrarEnLaCuadricula(userEvent);
    await userEvent.keyboard('{Home}');
    await expect(celda(canvas, 'lunes, 7 de diciembre de 2026')).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(celda(canvas, 'domingo, 13 de diciembre de 2026')).toHaveFocus();
  },
});

export const RePagYAvPag = meta.story({
  name: 'Teclado · Re Pág / Av Pág  cambian de mes',
  play: async ({ canvas, userEvent }) => {
    await entrarEnLaCuadricula(userEvent);
    await userEvent.keyboard('{PageDown}');
    await expect(canvas.getByRole('heading', { name: 'Enero 2027' })).toBeInTheDocument();
    await expect(celda(canvas, 'sábado, 9 de enero de 2027')).toHaveFocus();
    await userEvent.keyboard('{PageUp}');
    await expect(canvas.getByRole('heading', { name: 'Diciembre 2026' })).toBeInTheDocument();
    await expect(celda(canvas, 'miércoles, 9 de diciembre de 2026')).toHaveFocus();
  },
});

export const MayusRePagYAvPag = meta.story({
  name: 'Teclado · Mayús + Re Pág / Av Pág  cambian de año',
  play: async ({ canvas, userEvent }) => {
    await entrarEnLaCuadricula(userEvent);
    await userEvent.keyboard('{Shift>}{PageDown}{/Shift}');
    await expect(canvas.getByRole('heading', { name: 'Diciembre 2027' })).toBeInTheDocument();
    await expect(celda(canvas, 'jueves, 9 de diciembre de 2027')).toHaveFocus();
  },
});

export const IntroElige = meta.story({
  name: 'Teclado · Intro elige entrada y salida',
  play: async ({ canvas, userEvent, args }) => {
    await entrarEnLaCuadricula(userEvent);
    await userEvent.keyboard('{Enter}');
    await expect(celda(canvas, 'miércoles, 9 de diciembre de 2026')).toHaveAccessibleName(/entrada/);
    await expect(canvas.getByRole('status')).toHaveTextContent('Entrada: miércoles, 9 de diciembre de 2026');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{Enter}');
    await expect(celda(canvas, 'viernes, 11 de diciembre de 2026')).toHaveAccessibleName(/salida/);
    await expect(canvas.getByRole('status')).toHaveTextContent('Salida: viernes, 11 de diciembre de 2026');
    await expect(celda(canvas, 'jueves, 10 de diciembre de 2026')).toHaveAccessibleName(/dentro del rango/);
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
});

export const EspacioElige = meta.story({
  name: 'Teclado · Espacio elige el día',
  play: async ({ canvas, userEvent }) => {
    await entrarEnLaCuadricula(userEvent);
    await userEvent.keyboard('{ArrowDown}{ }');
    await expect(celda(canvas, 'miércoles, 16 de diciembre de 2026')).toHaveAttribute('aria-selected', 'true');
  },
});

export const EscCierra = meta.story({
  name: 'Teclado · Esc avisa para cerrar',
  play: async ({ userEvent, args }) => {
    await entrarEnLaCuadricula(userEvent);
    await userEvent.keyboard('{Escape}');
    await expect(args.onCerrar).toHaveBeenCalledTimes(1);
  },
});

// ── Estados y comportamientos ────────────────────────────────────────
export const DiaNoDisponibleNoSeElige = meta.story({
  name: 'Día no disponible: se enfoca pero no se elige',
  play: async ({ canvas, userEvent, args }) => {
    await entrarEnLaCuadricula(userEvent);
    await userEvent.keyboard('{ArrowLeft}');
    const dia = celda(canvas, 'martes, 8 de diciembre de 2026');
    await expect(dia).toHaveFocus();
    await expect(dia).toHaveAttribute('aria-disabled', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(dia).not.toHaveAttribute('aria-selected');
    await expect(args.onChange).not.toHaveBeenCalled();
  },
});

export const DiaDeOtroMesCambiaDeMes = meta.story({
  name: 'Día de otro mes: cambia de mes',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(celda(canvas, 'viernes, 1 de enero de 2027'));
    await expect(canvas.getByRole('heading', { name: 'Enero 2027' })).toBeInTheDocument();
  },
});

export const BotonesDeMes = meta.story({
  name: 'Botones de mes anterior y siguiente',
  play: async ({ canvas, userEvent }) => {
    const anterior = canvas.getByRole('button', { name: 'Mes anterior' });
    await expect(anterior).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(anterior);
    await expect(canvas.getByRole('heading', { name: 'Diciembre 2026' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Mes siguiente' }));
    await expect(canvas.getByRole('heading', { name: 'Enero 2027' })).toBeInTheDocument();
    await expect(anterior).not.toHaveAttribute('aria-disabled');
  },
});

export const NombreYCabeceras = meta.story({
  name: 'Nombres accesibles y cabeceras',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Elegir fechas' })).toBeInTheDocument();
    await expect(canvas.getByRole('grid', { name: 'Diciembre 2026' })).toBeInTheDocument();
    await expect(canvas.getAllByRole('columnheader')).toHaveLength(7);
    await expect(canvas.getByRole('columnheader', { name: 'lun' })).toHaveAttribute('abbr', 'lunes');
  },
});
