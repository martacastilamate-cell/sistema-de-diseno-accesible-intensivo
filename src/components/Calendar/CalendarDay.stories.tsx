import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { CalendarDay, type EstadoDia } from './CalendarDay';

const meta = preview.meta({
  title: 'Componentes/Calendar/Day',
  component: CalendarDay,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' },
  },
  // La celda vive dentro de una cuadrícula, como en el calendario real.
  decorators: [
    (Story) => (
      <table role="grid" aria-label="Ejemplo de día">
        <tbody>
          <tr>
            <Story />
          </tr>
        </tbody>
      </table>
    ),
  ],
  args: { Día: '9', 'aria-label': 'miércoles, 9 de diciembre de 2026' },
  argTypes: {
    Día: { description: 'Texto del día (propiedad de texto «Día» en Figma).' },
    Estado: {
      control: 'select',
      options: [
        'Default',
        'Hover',
        'Focus',
        'Today',
        'Selected',
        'Selected Focus',
        'In range',
        'Outside month',
        'Disabled',
      ] satisfies EstadoDia[],
      description: 'Variante visual (propiedad «Estado» en Figma).',
    },
  },
});

export const Default = meta.story({ args: { Estado: 'Default' } });
export const Hover = meta.story({ args: { Estado: 'Hover' } });
export const Focus = meta.story({ args: { Estado: 'Focus', tabIndex: 0 } });
export const Today = meta.story({
  args: { Estado: 'Today' },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText(/9 de diciembre/)).toHaveAttribute('aria-current', 'date');
  },
});
export const Selected = meta.story({
  args: { Estado: 'Selected' },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText(/9 de diciembre/)).toHaveAttribute('aria-selected', 'true');
  },
});
export const SelectedFocus = meta.story({
  name: 'Selected Focus',
  args: { Estado: 'Selected Focus', tabIndex: 0 },
});
export const InRange = meta.story({
  name: 'In range',
  args: { Estado: 'In range' },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText(/9 de diciembre/)).toHaveAttribute('aria-selected', 'true');
  },
});
export const OutsideMonth = meta.story({
  name: 'Outside month',
  args: { Estado: 'Outside month' },
});
export const Disabled = meta.story({
  args: { Estado: 'Disabled' },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText(/9 de diciembre/)).toHaveAttribute('aria-disabled', 'true');
  },
});

const ESTADOS: EstadoDia[] = [
  'Default',
  'Hover',
  'Focus',
  'Today',
  'Selected',
  'Selected Focus',
  'In range',
  'Outside month',
  'Disabled',
];

export const TodasLasVariantes = meta.story({
  name: 'Todas las variantes',
  decorators: [
    () => (
      <table role="grid" aria-label="Todos los estados del día">
        <tbody>
          <tr>
            {ESTADOS.map((estado) => (
              <CalendarDay
                key={estado}
                Día="9"
                Estado={estado}
                aria-label={`miércoles, 9 de diciembre de 2026, ${estado}`}
              />
            ))}
          </tr>
        </tbody>
      </table>
    ),
  ],
});
