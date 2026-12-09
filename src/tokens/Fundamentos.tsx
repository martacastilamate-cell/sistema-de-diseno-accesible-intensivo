import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import './Fundamentos.css'
import {
  espacios,
  estilosTexto,
  grupos,
  mapaNombres,
  otrasMedidas,
  paleta,
  radios,
} from './fundamentos.data'

/** Lee el valor resuelto de un token CSS (la fuente es tokens.css, no este archivo). */
function useToken(name: string) {
  const [valor, setValor] = useState('')
  const ref = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const el = ref.current ?? document.documentElement
    setValor(getComputedStyle(el).getPropertyValue(name).trim())
  }, [name])
  return [valor, ref] as const
}

/** Pasa rem a px para mostrarlo junto al token (16 px por rem). */
function aPx(valor: string) {
  if (valor.endsWith('rem')) return `${parseFloat(valor) * 16} px`
  if (valor.endsWith('px')) return `${parseFloat(valor)} px`
  return valor
}

const Valor = ({ token }: { token: string }) => {
  const [valor] = useToken(token)
  return <>{valor.startsWith('#') ? valor.toUpperCase() : aPx(valor)}</>
}

const Tarjeta = ({ token, titulo, children }: { token: string; titulo: string; children?: ReactNode }) => (
  <div className="fund-card">
    <div className="fund-swatch" style={{ background: `var(${token})` }} />
    <div className="fund-card-body">
      <span className="fund-name">{titulo}</span>
      {children}
    </div>
  </div>
)

export const Paleta = () => (
  <div className="fund fund-grid">
    {paleta.map((n) => (
      <Tarjeta key={n} token={`--${n}`} titulo={n}>
        <p className="fund-meta">
          <code>--{n}</code>
        </p>
        <p className="fund-meta">
          <Valor token={`--${n}`} />
        </p>
      </Tarjeta>
    ))}
  </div>
)

export const Roles = () => (
  <div className="fund">
    {grupos.map((g) => (
      <section key={g.titulo}>
        <h3>{g.titulo}</h3>
        <div className="fund-grid">
          {g.roles.map((r) => (
            <Tarjeta key={r.figma} token={r.css} titulo={r.figma}>
              <p className="fund-meta">
                Paleta: {r.paleta} · <Valor token={r.css} />
              </p>
              <p className="fund-meta">
                <code>var({r.css})</code>
              </p>
              <p className="fund-meta">{r.uso}</p>
              {r.contraste && <p className="fund-contrast">Contraste {r.contraste}</p>}
            </Tarjeta>
          ))}
        </div>
      </section>
    ))}
  </div>
)

export const Tipografia = () => (
  <div className="fund">
    {estilosTexto.map((e) => (
      <div className="fund-type" key={e.nombre}>
        <span className="fund-name">{e.nombre}</span>
        <p className="fund-meta">{e.detalle}</p>
        <p className="fund-meta">{e.uso}</p>
        <p
          className={[
            'fund-type-sample',
            `fund-w-${e.peso}`,
            `fund-lh-${e.interlineado}`,
            e.subrayado ? 'fund-underline' : '',
          ].join(' ')}
          style={{ fontSize: `var(${e.tamano})` } as CSSProperties}
        >
          {e.muestra}
        </p>
        <p className="fund-meta">
          Tamaño: <code>var({e.tamano})</code>
        </p>
      </div>
    ))}
  </div>
)

export const Espacio = () => (
  <div className="fund">
    {espacios.map((t) => (
      <div className="fund-space-row" key={t}>
        <span className="fund-name">
          {t.replace('--', '').replace('-', '/')} · <Valor token={t} />
        </span>
        <div className="fund-space-bar" style={{ width: `var(${t})` }} />
      </div>
    ))}
  </div>
)

export const Radios = () => (
  <div className="fund fund-shapes">
    {radios.map((r) => (
      <div key={r.css}>
        <div className="fund-shape" style={{ borderRadius: `var(${r.css})` }} />
        <p className="fund-name">
          {r.figma} · <Valor token={r.css} />
        </p>
        <p className="fund-meta">{r.uso}</p>
      </div>
    ))}
  </div>
)

export const Foco = () => (
  <div className="fund">
    <div style={{ padding: 'var(--space-3)' }}>
      <span className="fund-focus-demo">Ir al pago</span>
    </div>
    <p className="fund-meta">
      focus/width · <Valor token="--focus-width" /> — El anillo usa color/focus y se separa{' '}
      <Valor token="--focus-offset" /> del control (focus/offset). No se quita nunca.
    </p>
  </div>
)

export const ObjetivoMinimo = () => (
  <div className="fund">
    <div className="fund-target-demo" />
    <p className="fund-meta">
      target/min · <Valor token="--target-min" /> × <Valor token="--target-min" /> — Ningún control que
      se pueda pulsar mide menos, aunque el icono sea de 24 px.
    </p>
  </div>
)

export const OtrasMedidas = () => (
  <div className="fund">
    <table className="fund-table">
      <thead>
        <tr>
          <th>Variable en Figma</th>
          <th>Variable en CSS</th>
          <th>Valor</th>
          <th>Uso</th>
        </tr>
      </thead>
      <tbody>
        {otrasMedidas.map((m) => (
          <tr key={m.css}>
            <td>{m.figma}</td>
            <td>
              <code>{m.css}</code>
            </td>
            <td>
              <Valor token={m.css} />
            </td>
            <td>{m.uso}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

export const MapaNombres = () => (
  <div className="fund">
    <table className="fund-table">
      <thead>
        <tr>
          <th>Variable en Figma</th>
          <th>Colección</th>
          <th>Variable en CSS</th>
        </tr>
      </thead>
      <tbody>
        {mapaNombres.map((m) => (
          <tr key={m.css}>
            <td>{m.figma}</td>
            <td>{m.coleccion}</td>
            <td>
              <code>{m.css}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)
