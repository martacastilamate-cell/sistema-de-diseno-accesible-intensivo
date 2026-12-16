import type { StoryContext } from '@storybook/react-vite';
import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { SearchField, type SearchFieldProps } from './SearchField';

const DESTINOS = ['Málaga', 'Madrid', 'Barcelona', 'Sevilla', 'Valencia', 'Mallorca'];

const meta = preview.meta({
  title: 'Componentes/Search/Field',
  component: SearchField,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' }, // axe rompe la historia si hay violaciones
    docs: {
      description: {
        component:
          'Campo del buscador: etiqueta visible, campo de texto y botón de icono. Con `Sugerencias` es un combobox editable ' +
          'con lista (patrón Combobox de la APG, «list autocomplete with manual selection»): el foco no sale del campo y la opción ' +
          'activa se indica con `aria-activedescendant`. Hover y Foco son pseudo-estados reales (`:hover`, `:focus-visible`); ' +
          '«Con valor» sale de que `Valor` no esté vacío. Deshabilitado usa `aria-disabled` + `readOnly`. ' +
          'Las etiquetas son blancas porque el campo vive sobre el panel oscuro del buscador (`--search-panel-bg`).',
      },
    },
  },
  decorators: [
    (Historia) => (
      <div style={{ background: 'var(--search-panel-bg)', padding: 'var(--space-4)' }}>
        <div style={{ inlineSize: 'calc(var(--space-8) * 4)', minBlockSize: 'calc(var(--space-8) * 2)' }}>
          <Historia />
        </div>
      </div>
    ),
  ],
  args: { Sugerencias: DESTINOS, onValorChange: fn(), onBotonClick: fn() },
  argTypes: {
    Estado: {
      control: 'inline-radio',
      options: ['Reposo', 'Error', 'Deshabilitado'],
      description:
        'Propiedad «Estado» en Figma. Hover y Foco los da el navegador; «Con valor» sale de `Valor`. ' +
        'Error pone `aria-invalid` y enlaza el mensaje con `aria-describedby`; Deshabilitado pone `aria-disabled` y `readOnly`.',
      table: { defaultValue: { summary: 'Reposo' } },
    },
    Etiqueta: {
      control: 'text',
      description: 'Propiedad de texto «Etiqueta» en Figma. Etiqueta visible ligada con `for`/`id`: es el nombre accesible.',
      table: { defaultValue: { summary: 'Destino' } },
    },
    Valor: {
      control: 'text',
      description: 'Propiedad de texto «Valor» en Figma: el texto escrito. Vacío muestra el `Placeholder`.',
      table: { defaultValue: { summary: '' } },
    },
    Icono: {
      control: false,
      description: 'Propiedad «Icono» en Figma: contenido del botón de icono. Por defecto, la lupa.',
      table: { defaultValue: { summary: 'Icono/Lupa' } },
    },
    'Mensaje de error': {
      control: 'text',
      description: 'Propiedad de texto «Mensaje de error» en Figma. Se ve con `Estado="Error"` y se anuncia con `role="alert"`.',
      table: { defaultValue: { summary: 'Escribe un destino de la lista.' } },
    },
    Placeholder: {
      control: 'text',
      description: 'Texto de ejemplo del campo vacío. En Figma es el `Valor` de Reposo, Hover y Foco. Nunca sustituye a la etiqueta.',
      table: { defaultValue: { summary: 'Introduce tu destino' } },
    },
    EtiquetaDelBoton: {
      control: 'text',
      description: 'Nombre accesible del botón de icono: «Buscar destino», «Abrir calendario de entrada»…',
      table: { defaultValue: { summary: 'Buscar destino' } },
    },
    Sugerencias: {
      control: 'object',
      description: 'Si se da, el campo es un combobox con lista. Sin ella es un campo de texto normal.',
    },
    Obligatorio: {
      control: 'boolean',
      description: 'Añade «(obligatorio)» a la etiqueta y `aria-required="true"`.',
      table: { defaultValue: { summary: 'false' } },
    },
    onValorChange: { description: 'Se llama con cada cambio de texto y al elegir una sugerencia.' },
    onBotonClick: { description: 'Se llama al pulsar el botón de icono con ratón o con el dedo. No está en el orden de Tab.' },
  },
});

type Jugada = (contexto: StoryContext<SearchFieldProps>) => Promise<void>;

const campo = (canvas: StoryContext['canvas']) => canvas.getByRole('combobox', { name: 'Destino' });

// ── Una historia por cada valor de «Estado» de Figma (6) ──────────────
export const Reposo = meta.story({
  name: 'Reposo',
  args: { Estado: 'Reposo' },
  play: async ({ canvas }) => {
    const input = campo(canvas);
    await expect(input).toHaveAttribute('placeholder', 'Introduce tu destino');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(input).not.toHaveAttribute('aria-invalid');
  },
});

/** Hover real: el borde y el botón cambian respecto al reposo. */
export const Hover = meta.story({
  name: 'Hover',
  args: { Estado: 'Reposo' },
  play: async ({ canvas, userEvent }) => {
    const input = campo(canvas);
    const contenedor = input.parentElement as HTMLElement;
    const boton = canvas.getByRole('button', { name: 'Buscar destino' });
    const antes = [getComputedStyle(contenedor).borderTopColor, getComputedStyle(boton).backgroundColor];
    await userEvent.hover(input);
    await expect(getComputedStyle(contenedor).borderTopColor).not.toBe(antes[0]);
    await expect(getComputedStyle(boton).backgroundColor).not.toBe(antes[1]);
  },
});

/** Foco real por teclado: Tab enfoca el campo y aparece el borde de foco con su halo. */
export const Foco = meta.story({
  name: 'Foco',
  args: { Estado: 'Reposo' },
  play: async ({ canvas, userEvent }) => {
    const input = campo(canvas);
    await userEvent.tab();
    await expect(input).toHaveFocus();
    const contenedor = input.parentElement as HTMLElement;
    await expect(getComputedStyle(contenedor).boxShadow).not.toBe('none');
  },
});

export const ConValor = meta.story({
  name: 'Con valor',
  args: { Estado: 'Reposo', Valor: 'Málaga' },
  play: async ({ canvas }) => {
    await expect(campo(canvas)).toHaveValue('Málaga');
  },
});

/** Error: `aria-invalid` + `aria-describedby` al mensaje, que se anuncia con `role="alert"`. */
export const Error = meta.story({
  name: 'Error',
  args: { Estado: 'Error', Valor: 'Málaga' },
  play: async ({ canvas }) => {
    const input = campo(canvas);
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    const mensaje = canvas.getByRole('alert');
    await expect(mensaje).toHaveTextContent('Escribe un destino de la lista.');
    await expect(input).toHaveAccessibleDescription('Escribe un destino de la lista.');
    await expect(mensaje.id).toBe(input.getAttribute('aria-describedby'));
  },
});

/** Deshabilitado: `aria-disabled` + `readOnly`; enfocable, no cambia ni abre la lista. */
export const Deshabilitado = meta.story({
  name: 'Deshabilitado',
  args: { Estado: 'Deshabilitado' },
  play: async ({ canvas, userEvent, args }) => {
    const input = campo(canvas);
    await expect(input).toHaveAttribute('aria-disabled', 'true');
    await expect(input).toHaveAttribute('readonly');
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.keyboard('Mad');
    await userEvent.keyboard('{ArrowDown}');
    await expect(input).toHaveValue('');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(args.onValorChange).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button', { name: 'Buscar destino' }));
    await expect(args.onBotonClick).not.toHaveBeenCalled();
  },
});

export const TodasLasVariantes = meta.story({
  name: 'Todas las variantes',
  parameters: { layout: 'padded' },
  decorators: [
    (Historia) => (
      <div style={{ background: 'var(--search-panel-bg)', padding: 'var(--space-4)' }}>
        <Historia />
      </div>
    ),
  ],
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, calc(var(--space-8) * 4))',
        gap: 'var(--space-4)',
        alignItems: 'start',
      }}
    >
      <SearchField Estado="Reposo" />
      <SearchField Estado="Reposo" Valor="Málaga" />
      <SearchField Estado="Error" Valor="Málaga" />
      <SearchField Estado="Deshabilitado" />
      <SearchField Estado="Reposo" Obligatorio />
    </div>
  ),
});

// ── Teclado: una historia por cada fila de la ficha a11y (patrón Combobox de la APG) ──

/** Tab: el input es el único tab stop; el botón de icono y la lista quedan fuera. */
export const TeclaTab = meta.story({
  name: 'Teclado · Tab y Shift+Tab',
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
      <button type="button">Anterior</button>
      <SearchField {...args} />
      <button type="button">Siguiente</button>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Anterior' })).toHaveFocus();
    await userEvent.tab();
    await expect(campo(canvas)).toHaveFocus();
    await userEvent.tab(); // salta el botón de icono (tabindex -1)
    await expect(canvas.getByRole('button', { name: 'Siguiente' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(campo(canvas)).toHaveFocus();
  },
});

/** ↓ con la lista cerrada: la abre y activa la primera opción; el foco DOM no sale del input. */
export const TeclaFlechaAbajo = meta.story({
  name: 'Teclado · ↓ abre y recorre',
  play: async ({ canvas, userEvent }) => {
    const input = campo(canvas);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    const opciones = canvas.getAllByRole('option');
    await expect(opciones).toHaveLength(DESTINOS.length);
    await expect(input.getAttribute('aria-activedescendant')).toBe(opciones[0].id);
    await expect(opciones[0]).toHaveAttribute('aria-selected', 'true');
    await expect(input).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(input.getAttribute('aria-activedescendant')).toBe(opciones[1].id);
    await expect(opciones[0]).toHaveAttribute('aria-selected', 'false');
    await expect(opciones[1]).toHaveAttribute('aria-selected', 'true');
    await expect(input).toHaveFocus();
  },
});

/** ↑ con la lista cerrada: la abre en la última opción. Desde la primera da la vuelta. */
export const TeclaFlechaArriba = meta.story({
  name: 'Teclado · ↑ abre en la última',
  play: async ({ canvas, userEvent }) => {
    const input = campo(canvas);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}');
    const opciones = canvas.getAllByRole('option');
    await expect(input.getAttribute('aria-activedescendant')).toBe(opciones[DESTINOS.length - 1].id);
    await userEvent.keyboard('{ArrowDown}'); // desde la última, da la vuelta a la primera
    await expect(input.getAttribute('aria-activedescendant')).toBe(opciones[0].id);
    await userEvent.keyboard('{ArrowUp}'); // desde la primera, a la última
    await expect(input.getAttribute('aria-activedescendant')).toBe(opciones[DESTINOS.length - 1].id);
  },
});

/** Enter con una opción activa: la pone en el campo, cierra y el foco se queda en el campo. */
export const TeclaEnterElige = meta.story({
  name: 'Teclado · Enter elige la opción',
  play: async ({ canvas, userEvent, args }) => {
    const input = campo(canvas);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await expect(input).toHaveValue('Madrid');
    await expect(args.onValorChange).toHaveBeenCalledWith('Madrid');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await expect(canvas.queryByRole('listbox')).toBeNull();
    await expect(input).toHaveFocus();
  },
});

/** Enter con la lista cerrada: no lo intercepta el campo, así que envía el formulario. */
export const TeclaEnterEnvia = meta.story({
  name: 'Teclado · Enter con la lista cerrada envía el formulario',
  render: (args) => (
    <form onSubmit={(evento) => { evento.preventDefault(); args.onBotonClick?.(); }}>
      <SearchField {...args} />
    </form>
  ),
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await userEvent.keyboard('Madrid');
    await userEvent.keyboard('{Escape}'); // cierra la lista que abrió al escribir
    await expect(args.onBotonClick).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    await expect(args.onBotonClick).toHaveBeenCalledTimes(1);
    await expect(campo(canvas)).toHaveValue('Madrid');
  },
});

/** Enter con la lista abierta y sin opción activa: solo cierra, no envía. */
export const TeclaEnterSinOpcion = meta.story({
  name: 'Teclado · Enter con la lista abierta solo la cierra',
  render: (args) => (
    <form onSubmit={(evento) => { evento.preventDefault(); args.onBotonClick?.(); }}>
      <SearchField {...args} />
    </form>
  ),
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await userEvent.keyboard('Mad{Enter}');
    await expect(campo(canvas)).toHaveAttribute('aria-expanded', 'false');
    await expect(args.onBotonClick).not.toHaveBeenCalled();
  },
});

/** Esc con la lista abierta: la cierra, el foco sigue en el campo y el texto no cambia. */
export const TeclaEscape = meta.story({
  name: 'Teclado · Esc cierra la lista',
  play: async ({ canvas, userEvent }) => {
    const input = campo(canvas);
    await userEvent.tab();
    await userEvent.keyboard('Ma{ArrowDown}');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(input).toHaveValue('Ma'); // no limpia el campo (decisión de la ficha)
    await expect(input).toHaveFocus();
    await userEvent.keyboard('{Escape}'); // con la lista cerrada no hace nada
    await expect(input).toHaveValue('Ma');
  },
});

/** Alt+↓ abre sin activar ninguna opción; Alt+↑ cierra. */
export const TeclasAlt = meta.story({
  name: 'Teclado · Alt+↓ abre y Alt+↑ cierra',
  play: async ({ canvas, userEvent }) => {
    const input = campo(canvas);
    await userEvent.tab();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await expect(input).toHaveFocus();
    await userEvent.keyboard('{Alt>}{ArrowUp}{/Alt}');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(input).toHaveFocus();
  },
});

/** ←, →, Inicio y Fin: el foco visual vuelve al campo (sin opción activa) y la lista sigue abierta. */
export const TeclasDeEdicion = meta.story({
  name: 'Teclado · ← → Inicio Fin devuelven el foco visual al campo',
  play: async ({ canvas, userEvent }) => {
    const input = campo(canvas);
    await userEvent.tab();
    for (const tecla of ['{ArrowLeft}', '{ArrowRight}', '{Home}', '{End}']) {
      await userEvent.keyboard('{ArrowDown}');
      await expect(input).toHaveAttribute('aria-activedescendant');
      await userEvent.keyboard(tecla);
      await expect(input).not.toHaveAttribute('aria-activedescendant');
      await expect(input).toHaveAttribute('aria-expanded', 'true');
      await expect(input).toHaveFocus();
    }
  },
});

/** Escribir filtra la lista (sin acentos), abre la lista y la anuncia en la región de estado. */
export const EscribirFiltra = meta.story({
  name: 'Teclado · Escribir filtra y anuncia',
  play: async ({ canvas, userEvent }) => {
    const input = campo(canvas);
    await userEvent.tab();
    await userEvent.keyboard('mal');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    const nombres = canvas.getAllByRole('option').map((o) => o.textContent);
    await expect(nombres).toEqual(['Málaga', 'Mallorca']);
    await expect(canvas.getByRole('status')).toHaveTextContent('2 sugerencias disponibles');
    await userEvent.keyboard('{Backspace}{Backspace}{Backspace}');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('zzz');
    await expect(canvas.getByRole('status')).toHaveTextContent('Sin sugerencias');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  },
});

/** Con el ratón: pulsar una opción la elige y el foco no sale del campo. */
export const ElegirConRaton = meta.story({
  name: 'Ratón · Elegir una sugerencia',
  play: async ({ canvas, userEvent, args }) => {
    const input = campo(canvas);
    await userEvent.tab();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    await userEvent.click(canvas.getByRole('option', { name: 'Sevilla' }));
    await expect(input).toHaveValue('Sevilla');
    await expect(args.onValorChange).toHaveBeenCalledWith('Sevilla');
    await expect(input).toHaveFocus();
  },
});

/** El botón de icono tiene nombre propio, funciona con ratón y no está en el orden de Tab. */
export const BotonDeIcono = meta.story({
  name: 'Botón de icono · nombre propio',
  args: { EtiquetaDelBoton: 'Abrir calendario de entrada', Sugerencias: undefined },
  play: async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: 'Abrir calendario de entrada' });
    await expect(boton).toHaveAttribute('tabindex', '-1');
    await userEvent.click(boton);
    await expect(args.onBotonClick).toHaveBeenCalledTimes(1);
  },
});

/** Sin `Sugerencias` es un campo de texto normal: sin rol combobox ni atributos de lista. */
export const SinSugerencias = meta.story({
  name: 'Sin sugerencias · campo de texto',
  args: { Sugerencias: undefined },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Destino' });
    await expect(input).not.toHaveAttribute('aria-expanded');
    await expect(input).not.toHaveAttribute('aria-controls');
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.queryByRole('listbox')).toBeNull();
  },
});

/** Obligatorio: «(obligatorio)» en la etiqueta y `aria-required`. */
export const Obligatorio = meta.story({
  name: 'Obligatorio',
  args: { Obligatorio: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Destino (obligatorio)' });
    await expect(input).toHaveAttribute('aria-required', 'true');
  },
});

/** Nombre accesible = etiqueta visible (2.5.3); el placeholder no es la etiqueta. */
export const NombreAccesible = meta.story({
  name: 'Nombre accesible = etiqueta visible',
  args: { Etiqueta: 'Ciudad de destino' },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('combobox', { name: 'Ciudad de destino' });
    await expect(canvas.getByText('Ciudad de destino')).toBeVisible();
    await expect(input).not.toHaveAttribute('aria-label');
  },
});

export type { Jugada };
