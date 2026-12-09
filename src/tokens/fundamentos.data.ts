/*
 * Datos de documentación de los fundamentos.
 * Fuente: Figma · páginas «Fundamentos» y «Documentación», y colecciones Paleta / Roles / Medidas.
 * Los valores (hex, px) NO se repiten aquí: la página los lee de los tokens CSS en tiempo de ejecución.
 */

export const paleta = [
  'blanco',
  'crema-100',
  'gris-400',
  'gris-600',
  'tinta-900',
  'teja-500',
  'teja-700',
  'rojo-700',
  'rojo-100',
  'verde-700',
  'verde-100',
] as const

export type Rol = {
  /** Nombre en Figma, p. ej. color/action */
  figma: string
  /** Variable CSS, p. ej. --color-action */
  css: string
  /** Color de Paleta al que apunta */
  paleta: (typeof paleta)[number]
  uso: string
  contraste?: string
}

export type GrupoRoles = { titulo: string; roles: Rol[] }

export const grupos: GrupoRoles[] = [
  {
    titulo: 'Fondos',
    roles: [
      { figma: 'color/background/page', css: '--color-background-page', paleta: 'blanco', uso: 'Fondo general de las pantallas.' },
      { figma: 'color/background/card', css: '--color-background-card', paleta: 'crema-100', uso: 'Tarjetas y superficies destacadas.' },
      { figma: 'color/background/error', css: '--color-background-error', paleta: 'rojo-100', uso: 'Fondo de los avisos de error.' },
      { figma: 'color/background/success', css: '--color-background-success', paleta: 'verde-100', uso: 'Fondo de los avisos de éxito.' },
    ],
  },
  {
    titulo: 'Texto',
    roles: [
      { figma: 'color/text/primary', css: '--color-text-primary', paleta: 'tinta-900', uso: 'Títulos y texto principal.', contraste: '18:1 sobre color/background/page · cumple AA para texto' },
      { figma: 'color/text/secondary', css: '--color-text-secondary', paleta: 'gris-600', uso: 'Texto de apoyo: autoría y ayudas.', contraste: '7:1 sobre color/background/page · cumple AA para texto' },
      { figma: 'color/text/tertiary', css: '--color-text-tertiary', paleta: 'gris-400', uso: 'Notas pequeñas y texto de ayuda.', contraste: '3,3:1 sobre color/background/page · cumple 3:1, solo para bordes, iconos y texto grande' },
    ],
  },
  {
    titulo: 'Acción y marca',
    roles: [
      { figma: 'color/action', css: '--color-action', paleta: 'tinta-900', uso: 'Fondo del botón principal.', contraste: '18:1 sobre color/background/page · cumple AA para texto' },
      { figma: 'color/on-action', css: '--color-on-action', paleta: 'blanco', uso: 'Texto e iconos sobre color/action.', contraste: '18:1 sobre color/action · cumple AA para texto' },
      { figma: 'color/brand', css: '--color-brand', paleta: 'teja-700', uso: 'Marca y enlaces.', contraste: '6,3:1 sobre color/background/page · cumple AA para texto' },
      { figma: 'color/focus', css: '--color-focus', paleta: 'teja-700', uso: 'Anillo de foco de 3 px.', contraste: '6,3:1 sobre color/background/page · cumple AA para texto' },
      { figma: 'color/border', css: '--color-border', paleta: 'gris-600', uso: 'Bordes de controles.', contraste: '7:1 sobre color/background/page · cumple AA para texto' },
    ],
  },
  {
    titulo: 'Estado',
    roles: [
      { figma: 'color/error', css: '--color-error', paleta: 'rojo-700', uso: 'Texto e iconos de error y botón de peligro.', contraste: '5,7:1 sobre color/background/error · cumple AA para texto' },
      { figma: 'color/success', css: '--color-success', paleta: 'verde-700', uso: 'Texto e iconos de éxito.', contraste: '5,6:1 sobre color/background/success · cumple AA para texto' },
    ],
  },
]

export type EstiloTexto = {
  nombre: string
  /** Variable de Medidas con el tamaño, si existe */
  tamano: string
  detalle: string
  uso: string
  muestra: string
  peso: 'bold' | 'semibold' | 'regular'
  interlineado: 'titulo' | 'cuerpo' | 'portada'
  subrayado?: boolean
}

export const estilosTexto: EstiloTexto[] = [
  { nombre: 'Título 1', tamano: '--font-size-heading-1', detalle: 'Inter Bold · 36 px · interlineado 120 %', uso: 'Título de página. Uno por pantalla.', muestra: 'Obras únicas de artistas del norte', peso: 'bold', interlineado: 'titulo' },
  { nombre: 'Título 2', tamano: '--font-size-heading-2', detalle: 'Inter Semi Bold · 24 px · interlineado 120 %', uso: 'Títulos de sección, de tarjeta y de diálogo.', muestra: 'Obras únicas de artistas del norte', peso: 'semibold', interlineado: 'titulo' },
  { nombre: 'Cuerpo', tamano: '--font-size-body', detalle: 'Inter Regular · 16 px · interlineado 150 %', uso: 'Texto general y descripciones.', muestra: 'Obras únicas de artistas del norte', peso: 'regular', interlineado: 'cuerpo' },
  { nombre: 'Pequeño', tamano: '--font-size-small', detalle: 'Inter Regular · 14 px · interlineado 150 %', uso: 'Notas, ayudas y metadatos.', muestra: 'Obras únicas de artistas del norte', peso: 'regular', interlineado: 'cuerpo' },
  { nombre: 'Botón', tamano: '--font-size-body', detalle: 'Inter Semi Bold · 16 px · interlineado 150 %', uso: 'Etiquetas de botones y controles.', muestra: 'Obras únicas de artistas del norte', peso: 'semibold', interlineado: 'cuerpo' },
  { nombre: 'Enlace', tamano: '--font-size-body', detalle: 'Inter Regular · 16 px · interlineado 150 % · subrayado', uso: 'Texto de los enlaces.', muestra: 'Obras únicas de artistas del norte', peso: 'regular', interlineado: 'cuerpo', subrayado: true },
  { nombre: 'Portada', tamano: '--font-size-display', detalle: 'Inter Bold · 72 px · interlineado 110 %', uso: 'Solo en la portada del sistema.', muestra: 'Arte Norte', peso: 'bold', interlineado: 'portada' },
]

export const espacios = ['--space-1', '--space-2', '--space-3', '--space-4', '--space-5', '--space-6', '--space-7', '--space-8'] as const

export const radios = [
  { css: '--radius-control', figma: 'radius/control', uso: 'Botones, campos y avisos.' },
  { css: '--radius-card', figma: 'radius/card', uso: 'Tarjetas y diálogos.' },
] as const

export const mapaNombres = [
  { figma: 'color/action', coleccion: 'Roles', css: '--color-action' },
  { figma: 'color/background/card', coleccion: 'Roles', css: '--color-background-card' },
  { figma: 'crema-100', coleccion: 'Paleta', css: '--crema-100' },
  { figma: 'space/4', coleccion: 'Medidas', css: '--space-4' },
  { figma: 'radius/control', coleccion: 'Medidas', css: '--radius-control' },
  { figma: 'font-size/body', coleccion: 'Medidas', css: '--font-size-body' },
] as const

export const otrasMedidas = [
  { figma: 'focus/width', css: '--focus-width', uso: 'Grosor del contorno de foco.' },
  { figma: 'focus/offset', css: '--focus-offset', uso: 'Separación entre el componente y su contorno de foco.' },
  { figma: 'target/min', css: '--target-min', uso: 'Tamaño mínimo del área de pulsación: 44 × 44 px.' },
  { figma: 'border/width', css: '--border-width', uso: 'Grosor del borde de los controles (caja de la casilla, campos).' },
  { figma: 'opacity/disabled', css: '--opacity-disabled', uso: 'Opacidad de un control desactivado, en %. Un control desactivado no necesita cumplir el contraste mínimo (WCAG 1.4.3).' },
] as const
