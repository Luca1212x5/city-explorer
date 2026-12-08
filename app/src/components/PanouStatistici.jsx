import { useState, useEffect } from 'react'
import { getStatistici } from '../api/statistici'

export default function PanouStatistici() {
  const [prag, setPrag] = useState(3)
  const [tara, setTara] = useState('')
  const [date, setDate] = useState(null)

  useEffect(() => {
    if (!Number.isInteger(prag) || prag < 1) return
    getStatistici(prag, tara)
      .then(setDate)
      .catch(console.error)
  }, [prag, tara])

  return (
    <section className="panou">
      <h2>Statistici</h2>
      <p>
        Cel puțin{' '}
        <input
          type="number"
          min="1"
          value={prag}
          onChange={(e) => setPrag(Number(e.target.value))}
        />{' '}
        zile &nbsp;&nbsp; Țara{' '}
        <input
          type="text"
          placeholder="toate"
          value={tara}
          onChange={(e) => setTara(e.target.value)}
        />
      </p>

      {date && (
        date.destinatii === 0 ? (
          <div className="gol">
            Nicio destinație cu cel puțin {prag} zile.
          </div>
        ) : (
          <ul>
            <li>Destinații: {date.destinatii}</li>
            <li>Total zile: {date.zile}</li>
            <li>Media: {date.medie} zile</li>
          </ul>
        )
      )}
    </section>
  )
}