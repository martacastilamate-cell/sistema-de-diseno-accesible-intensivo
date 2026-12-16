import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';
import { CalendarNavButton } from './CalendarNavButton';

const meta = preview.meta({
  title: 'Componentes/Calendar/NavButton',
  component: CalendarNavButton,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    a11y: { test: 'error' },
  },
  args: { Dirección: 'Previous', onClick: fn() },
  argTypes: {
    Dirección: {
      control: 'inline-radio',
      options: ['Previous', 'Next'],
      description: 'Propiedad «Dirección» en Figma.',
    },
    Estado: {
      control: 'select',
      options: ['Default', 'Hover', 'Focus', 'Disabled'],
      description: 'Propiedad «Estado» en Figma.',
    },
  },
});

export const PreviousDefault = meta.story({
  name: 'Previous · Default',
  args: { Dirección: 'Previous', Estado: 'Default' },
  play: async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: 'Mes anterior' });
    await userEvent.click(boton);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
});
export const PreviousHover = meta.story({
  name: 'Previous · Hover',
  args: { Dirección: 'Previous', Estado: 'Hover' },
});
export const PreviousFocus = meta.story({
  name: 'Previous · Focus',
  args: { Dirección: 'Previous', Estado: 'Focus' },
});
export const PreviousDisabled = meta.story({
  name: 'Previous · Disabled',
  args: { Dirección: 'Previous', Estado: 'Disabled' },
  play: async ({ canvas, userEvent, args }) => {
    const boton = canvas.getByRole('button', { name: 'Mes anterior' });
    await expect(boton).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(boton);
    await expect(args.onClick).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(boton).toHaveFocus(); // sigue siendo enfocable
  },
});

export const NextDefault = meta.story({
  name: 'Next · Default',
  args: { Dirección: 'Next', Estado: 'Default' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Mes siguiente' })).toBeInTheDocument();
  },
});
export const NextHover = meta.story({
  name: 'Next · Hover',
  args: { Dirección: 'Next', Estado: 'Hover' },
});
export const NextFocus = meta.story({
  name: 'Next · Focus',
  args: { Dirección: 'Next', Estado: 'Focus' },
});
export const NextDisabled = meta.story({
  name: 'Next · Disabled',
  args: { Dirección: 'Next', Estado: 'Disabled' },
});

export const TodasLasVariantes = meta.story({
  name: 'Todas las variantes',
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, auto)', gap: 'var(--space-3)' }}>
      {(['Previous', 'Next'] as const).flatMap((direccion) =>
        (['Default', 'Hover', 'Focus', 'Disabled'] as const).map((estado) => (
          <CalendarNavButton
            key={`${direccion}-${estado}`}
            Dirección={direccion}
            Estado={estado}
            aria-label={`${direccion === 'Previous' ? 'Mes anterior' : 'Mes siguiente'} (${estado})`}
          />
        )),
      )}
    </div>
  ),
});
