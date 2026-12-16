import type { StoryContext } from '@storybook/react-vite';
import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { Button, type ButtonProps } from './Button';

const meta = preview.meta({
  title: 'Componentes/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' }, // axe rompe la historia si hay violaciones
    docs: {
      description: {
        component:
          'Botón. Elemento nativo `<button>`; patrón Button de la APG. Enter y Space lo activan y el foco se queda en él. ' +
          'Deshabilitado y Cargando usan `aria-disabled`: siguen siendo enfocables y no ejecutan la acción. ' +
          'Hover y Foco son pseudo-estados reales (`:hover`, `:focus-visible`), no props. ' +
          'Accesible con teclado y lector de pantalla.',
      },
    },
  },
  args: { onClick: fn() },
  argTypes: {
    Jerarquía: {
      control: 'inline-radio',
      options: ['Primario', 'Secundario'],
      description: 'Propiedad «Jerarquía» en Figma. Primario: acción principal de la pantalla. Secundario: acción alternativa.',
      table: { defaultValue: { summary: 'Primario' } },
    },
    Tamaño: {
      control: 'inline-radio',
      options: ['Pequeño', 'Medio', 'Grande'],
      description: 'Propiedad «Tamaño» en Figma. Los tres miden 44 px o más (2.5.8).',
      table: { defaultValue: { summary: 'Pequeño' } },
    },
    Estado: {
      control: 'inline-radio',
      options: ['Reposo', 'Deshabilitado', 'Cargando'],
      description:
        'Propiedad «Estado» en Figma. Hover y Foco no son props: los da el navegador con el ratón y el teclado. ' +
        'Deshabilitado y Cargando ponen `aria-disabled`; Cargando añade `aria-busy`.',
      table: { defaultValue: { summary: 'Reposo' } },
    },
    Texto: {
      control: 'text',
      description: 'Propiedad de texto «Texto» en Figma. Es el nombre accesible del botón.',
      table: { defaultValue: { summary: 'Buscar hoteles' } },
    },
    onClick: { description: 'Se llama al activar con ratón, Enter o Space. No se llama si el botón está inactivo.' },
  },
});

type Jugada = (contexto: StoryContext<ButtonProps>) => Promise<void>;

const NOMBRE = 'Buscar hoteles';

const comprobarReposo: Jugada = async ({ canvas, userEvent, args }) => {
  const boton = canvas.getByRole('button', { name: NOMBRE });
  await expect(boton).not.toHaveAttribute('aria-disabled');
  await userEvent.click(boton);
  await expect(args.onClick).toHaveBeenCalledTimes(1);
};

/** Hover real: el fondo cambia respecto al reposo. */
const comprobarHover: Jugada = async ({ canvas, userEvent }) => {
  const boton = canvas.getByRole('button', { name: NOMBRE });
  const antes = getComputedStyle(boton).backgroundColor;
  await userEvent.hover(boton);
  await expect(getComputedStyle(boton).backgroundColor).not.toBe(antes);
};

/** Foco real por teclado: Tab enfoca el botón y aparece el anillo. */
const comprobarFoco: Jugada = async ({ canvas, userEvent }) => {
  const boton = canvas.getByRole('button', { name: NOMBRE });
  await userEvent.tab();
  await expect(boton).toHaveFocus();
  await expect(getComputedStyle(boton).boxShadow).not.toBe('none');
};

/** Deshabilitado: aria-disabled, enfocable y sin acción con ratón, Enter ni Space. */
const comprobarInactivo = (nombre: string): Jugada =>
  async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: nombre });
    await expect(boton).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(boton);
    await userEvent.tab();
    await expect(boton).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).not.toHaveBeenCalled();
    await expect(boton).toHaveFocus();
  };

/** Cargando: inactivo + aria-busy, nombre «Cargando…» y anuncio en la región de estado. */
const comprobarCargando: Jugada = async (contexto) => {
  await comprobarInactivo('Cargando…')(contexto);
  const boton = contexto.canvas.getByRole('button', { name: 'Cargando…' });
  await expect(boton).toHaveAttribute('aria-busy', 'true');
  await expect(contexto.canvas.getByRole('status')).toHaveTextContent('Cargando…');
};

// ── Una historia por cada combinación de Figma: Jerarquía × Tamaño × Estado (30) ──
export const PrimarioPequenoReposo = meta.story({
  name: 'Primario · Pequeño · Reposo',
  args: { Jerarquía: 'Primario', Tamaño: 'Pequeño', Estado: 'Reposo' },
  play: comprobarReposo,
});

export const PrimarioPequenoHover = meta.story({
  name: 'Primario · Pequeño · Hover',
  args: { Jerarquía: 'Primario', Tamaño: 'Pequeño', Estado: 'Reposo' },
  play: comprobarHover,
});

export const PrimarioPequenoFoco = meta.story({
  name: 'Primario · Pequeño · Foco',
  args: { Jerarquía: 'Primario', Tamaño: 'Pequeño', Estado: 'Reposo' },
  play: comprobarFoco,
});

export const PrimarioPequenoDeshabilitado = meta.story({
  name: 'Primario · Pequeño · Deshabilitado',
  args: { Jerarquía: 'Primario', Tamaño: 'Pequeño', Estado: 'Deshabilitado' },
  play: comprobarInactivo('Buscar hoteles'),
});

export const PrimarioPequenoCargando = meta.story({
  name: 'Primario · Pequeño · Cargando',
  args: { Jerarquía: 'Primario', Tamaño: 'Pequeño', Estado: 'Cargando' },
  play: comprobarCargando,
});

export const PrimarioMedioReposo = meta.story({
  name: 'Primario · Medio · Reposo',
  args: { Jerarquía: 'Primario', Tamaño: 'Medio', Estado: 'Reposo' },
  play: comprobarReposo,
});

export const PrimarioMedioHover = meta.story({
  name: 'Primario · Medio · Hover',
  args: { Jerarquía: 'Primario', Tamaño: 'Medio', Estado: 'Reposo' },
  play: comprobarHover,
});

export const PrimarioMedioFoco = meta.story({
  name: 'Primario · Medio · Foco',
  args: { Jerarquía: 'Primario', Tamaño: 'Medio', Estado: 'Reposo' },
  play: comprobarFoco,
});

export const PrimarioMedioDeshabilitado = meta.story({
  name: 'Primario · Medio · Deshabilitado',
  args: { Jerarquía: 'Primario', Tamaño: 'Medio', Estado: 'Deshabilitado' },
  play: comprobarInactivo('Buscar hoteles'),
});

export const PrimarioMedioCargando = meta.story({
  name: 'Primario · Medio · Cargando',
  args: { Jerarquía: 'Primario', Tamaño: 'Medio', Estado: 'Cargando' },
  play: comprobarCargando,
});

export const PrimarioGrandeReposo = meta.story({
  name: 'Primario · Grande · Reposo',
  args: { Jerarquía: 'Primario', Tamaño: 'Grande', Estado: 'Reposo' },
  play: comprobarReposo,
});

export const PrimarioGrandeHover = meta.story({
  name: 'Primario · Grande · Hover',
  args: { Jerarquía: 'Primario', Tamaño: 'Grande', Estado: 'Reposo' },
  play: comprobarHover,
});

export const PrimarioGrandeFoco = meta.story({
  name: 'Primario · Grande · Foco',
  args: { Jerarquía: 'Primario', Tamaño: 'Grande', Estado: 'Reposo' },
  play: comprobarFoco,
});

export const PrimarioGrandeDeshabilitado = meta.story({
  name: 'Primario · Grande · Deshabilitado',
  args: { Jerarquía: 'Primario', Tamaño: 'Grande', Estado: 'Deshabilitado' },
  play: comprobarInactivo('Buscar hoteles'),
});

export const PrimarioGrandeCargando = meta.story({
  name: 'Primario · Grande · Cargando',
  args: { Jerarquía: 'Primario', Tamaño: 'Grande', Estado: 'Cargando' },
  play: comprobarCargando,
});

export const SecundarioPequenoReposo = meta.story({
  name: 'Secundario · Pequeño · Reposo',
  args: { Jerarquía: 'Secundario', Tamaño: 'Pequeño', Estado: 'Reposo' },
  play: comprobarReposo,
});

export const SecundarioPequenoHover = meta.story({
  name: 'Secundario · Pequeño · Hover',
  args: { Jerarquía: 'Secundario', Tamaño: 'Pequeño', Estado: 'Reposo' },
  play: comprobarHover,
});

export const SecundarioPequenoFoco = meta.story({
  name: 'Secundario · Pequeño · Foco',
  args: { Jerarquía: 'Secundario', Tamaño: 'Pequeño', Estado: 'Reposo' },
  play: comprobarFoco,
});

export const SecundarioPequenoDeshabilitado = meta.story({
  name: 'Secundario · Pequeño · Deshabilitado',
  args: { Jerarquía: 'Secundario', Tamaño: 'Pequeño', Estado: 'Deshabilitado' },
  play: comprobarInactivo('Buscar hoteles'),
});

export const SecundarioPequenoCargando = meta.story({
  name: 'Secundario · Pequeño · Cargando',
  args: { Jerarquía: 'Secundario', Tamaño: 'Pequeño', Estado: 'Cargando' },
  play: comprobarCargando,
});

export const SecundarioMedioReposo = meta.story({
  name: 'Secundario · Medio · Reposo',
  args: { Jerarquía: 'Secundario', Tamaño: 'Medio', Estado: 'Reposo' },
  play: comprobarReposo,
});

export const SecundarioMedioHover = meta.story({
  name: 'Secundario · Medio · Hover',
  args: { Jerarquía: 'Secundario', Tamaño: 'Medio', Estado: 'Reposo' },
  play: comprobarHover,
});

export const SecundarioMedioFoco = meta.story({
  name: 'Secundario · Medio · Foco',
  args: { Jerarquía: 'Secundario', Tamaño: 'Medio', Estado: 'Reposo' },
  play: comprobarFoco,
});

export const SecundarioMedioDeshabilitado = meta.story({
  name: 'Secundario · Medio · Deshabilitado',
  args: { Jerarquía: 'Secundario', Tamaño: 'Medio', Estado: 'Deshabilitado' },
  play: comprobarInactivo('Buscar hoteles'),
});

export const SecundarioMedioCargando = meta.story({
  name: 'Secundario · Medio · Cargando',
  args: { Jerarquía: 'Secundario', Tamaño: 'Medio', Estado: 'Cargando' },
  play: comprobarCargando,
});

export const SecundarioGrandeReposo = meta.story({
  name: 'Secundario · Grande · Reposo',
  args: { Jerarquía: 'Secundario', Tamaño: 'Grande', Estado: 'Reposo' },
  play: comprobarReposo,
});

export const SecundarioGrandeHover = meta.story({
  name: 'Secundario · Grande · Hover',
  args: { Jerarquía: 'Secundario', Tamaño: 'Grande', Estado: 'Reposo' },
  play: comprobarHover,
});

export const SecundarioGrandeFoco = meta.story({
  name: 'Secundario · Grande · Foco',
  args: { Jerarquía: 'Secundario', Tamaño: 'Grande', Estado: 'Reposo' },
  play: comprobarFoco,
});

export const SecundarioGrandeDeshabilitado = meta.story({
  name: 'Secundario · Grande · Deshabilitado',
  args: { Jerarquía: 'Secundario', Tamaño: 'Grande', Estado: 'Deshabilitado' },
  play: comprobarInactivo('Buscar hoteles'),
});

export const SecundarioGrandeCargando = meta.story({
  name: 'Secundario · Grande · Cargando',
  args: { Jerarquía: 'Secundario', Tamaño: 'Grande', Estado: 'Cargando' },
  play: comprobarCargando,
});

export const TodasLasVariantes = meta.story({
  name: 'Todas las variantes',
  parameters: { layout: 'padded' },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
      {(['Primario', 'Secundario'] as const).map((jerarquia) =>
        (['Pequeño', 'Medio', 'Grande'] as const).map((tamano) => (
          <div
            key={`${jerarquia}-${tamano}`}
            style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-3)' }}
          >
            {(['Reposo', 'Deshabilitado', 'Cargando'] as const).map((estado) => (
              <Button key={estado} Jerarquía={jerarquia} Tamaño={tamano} Estado={estado} />
            ))}
          </div>
        )),
      )}
    </div>
  ),
});

// ── Teclado: una historia por cada fila de la ficha a11y (patrón Button de la APG) ──

const ConVecinos = (args: ButtonProps) => (
  <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
    <button type="button">Anterior</button>
    <Button {...args} />
    <button type="button">Siguiente</button>
  </div>
);

export const TeclaTab = meta.story({
  name: 'Teclado · Tab y Shift+Tab',
  render: (args) => <ConVecinos {...args} />,
  play: async ({ canvas, userEvent }) => {
    const boton = canvas.getByRole('button', { name: NOMBRE });
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Anterior' })).toHaveFocus();
    await userEvent.tab();
    await expect(boton).toHaveFocus(); // un único tab stop
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Siguiente' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(boton).toHaveFocus();
  },
});

export const TeclaEnter = meta.story({
  name: 'Teclado · Enter',
  play: async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: NOMBRE });
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await expect(boton).toHaveFocus(); // el foco se queda en el botón tras activar
  },
});

export const TeclaEspacio = meta.story({
  name: 'Teclado · Space',
  play: async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: NOMBRE });
    await userEvent.tab();
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await expect(boton).toHaveFocus();
  },
});

export const TeclasEnDeshabilitado = meta.story({
  name: 'Teclado · Enter y Space en Deshabilitado',
  args: { Estado: 'Deshabilitado' },
  play: comprobarInactivo(NOMBRE),
});

export const TeclasEnCargando = meta.story({
  name: 'Teclado · Enter y Space en Cargando',
  args: { Estado: 'Cargando' },
  play: comprobarCargando,
});

export const NombreAccesible = meta.story({
  name: 'Nombre accesible = texto visible',
  args: { Texto: 'Reservar ahora' },
  play: async ({ canvas }) => {
    const boton = canvas.getByRole('button', { name: 'Reservar ahora' });
    await expect(boton).toHaveTextContent('Reservar ahora');
    await expect(boton).not.toHaveAttribute('aria-label');
  },
});
