import { setProjectAnnotations } from '@storybook/react-vite'
import * as projectAnnotations from './preview'

// Aplica la configuración de Storybook (addons, parámetros de a11y) a las pruebas de historias.
setProjectAnnotations([projectAnnotations])
