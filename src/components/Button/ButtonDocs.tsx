import '../../tokens/Fundamentos.css';

type Fila = { propiedad: string; figma: string; css: string };

/** Lee el valor resuelto del token en vivo (la fuente es tokens.css, no este archivo). */
function Valor({ token }: { token: string }) {
  const valor = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  if (valor.endsWith('rem')) return <>{`${parseFloat(valor) * 16} px`}</>;
  return <>{valor.startsWith('#') ? valor.toUpperCase() : valor}</>;
}

export function TablaMedidas({ filas }: { filas: Fila[] }) {
  return (
    <div className="fund">
      <table className="fund-table">
        <thead>
          <tr>
            <th>Propiedad</th>
            <th>Token (Figma)</th>
            <th>Variable CSS</th>
            <th>Valor</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.css}>
              <td>{f.propiedad}</td>
              <td>
                <code>{f.figma}</code>
              </td>
              <td>
                <code>{f.css}</code>
              </td>
              <td>
                <Valor token={f.css} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
