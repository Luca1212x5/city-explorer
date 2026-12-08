import { useState, useEffect } from 'react'
import Cautare from './components/Cautare.jsx'
import PanouStatistici from './components/PanouStatistici.jsx'
import PaginaAutentificare from './components/PaginaAutentificare.jsx'
import BaraCont from './components/BaraCont.jsx'
import { citesteSesiune, scrieSesiune, stergeSesiune } from './sesiune.js'
import {
  getDestinatii,
  patchVizitat,
  stergeDestinatie,
  postDestinatie,
} from './api/destinatii.js'
import {
  getNevizitate,
  totalZile,
  adaugaDestinatie,
  stergeDestinatie as scoateDinLista,
} from './utils/destinatii.js'
import Rezumat from './components/Rezumat.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import './App.css'

function explica(error) {
  if (error.message.includes('401')) {
    return 'Serverul a refuzat operația: sesiunea nu este valabilă.'
  }
  return `Operația nu a reușit: ${error.message}`
}

export default function App() {
  const [sesiune, setSesiune] = useState(citesteSesiune)
  const [destinatii, setDestinatii] = useState([])
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)
  const [mesajOperatie, setMesajOperatie] = useState(null)
  const [seTrimite, setSeTrimite] = useState(false)
  const [textCautare, setTextCautare] = useState('')

  useEffect(() => {
    async function incarca() {
      try {
        setIncarcare(true)
        const lista = await getDestinatii()
        setDestinatii(lista)
      } catch (err) {
        setEroare(err.message)
      } finally {
        setIncarcare(false)
      }
    }
    incarca()
  }, [])

  if (!sesiune) {
    return (
      <PaginaAutentificare
        onIntrare={(token, email) => {
          const noua = { rol: 'utilizator', email, token }
          scrieSesiune(noua)
          setMesajOperatie(null)
          setSesiune(noua)
        }}
        onVizitator={() => {
          const noua = { rol: 'vizitator' }
          scrieSesiune(noua)
          setMesajOperatie(null)
          setSesiune(noua)
        }}
      />
    )
  }

  const autentificat = sesiune.rol === 'utilizator'

  function handleIesire() {
    stergeSesiune()
    setMesajOperatie(null)
    setSesiune(null)
  }

  async function handleToggle(id) {
    const destinatieCurenta = destinatii.find((d) => d.id === id)
    if (!destinatieCurenta) return
    setMesajOperatie(null)
    try {
      const destinatieActualizata = await patchVizitat(
        id,
        !destinatieCurenta.vizitat,
        sesiune.token,
      )
      setDestinatii((curent) =>
        curent.map((d) => (d.id === id ? destinatieActualizata : d)),
      )
    } catch (err) {
      setMesajOperatie(explica(err))
    }
  }

  async function handleAdd(destinatieNoua) {
    setSeTrimite(true)
    setMesajOperatie(null)
    try {
      const destinatieSalvata = await postDestinatie(destinatieNoua, sesiune.token)
      setDestinatii((curent) => adaugaDestinatie(curent, destinatieSalvata))
    } catch (err) {
      setMesajOperatie(explica(err))
    } finally {
      setSeTrimite(false)
    }
  }

  async function handleDelete(id) {
    setMesajOperatie(null)
    try {
      await stergeDestinatie(id, sesiune.token)
      setDestinatii((curent) => scoateDinLista(curent, id))
    } catch (err) {
      setMesajOperatie(explica(err))
    }
  }

  const text = textCautare.trim().toLowerCase()
  const afisate = destinatii.filter(
    (d) =>
      d.oras.toLowerCase().includes(text) ||
      d.tara.toLowerCase().includes(text),
  )
  const nevizitate = getNevizitate(destinatii)

  return (
    <main>
      <h1>City Explorer</h1>
      <BaraCont sesiune={sesiune} onIesire={handleIesire} />
      {mesajOperatie && <p className="stare eroare">{mesajOperatie}</p>}
      <PanouStatistici />

      {incarcare && <p className="stare">Se încarcă destinațiile...</p>}
      {eroare && <p className="stare eroare">{eroare}</p>}

      {!incarcare && !eroare && (
        <>
          <Rezumat
            total={destinatii.length}
            nevizitate={nevizitate.length}
            zile={totalZile(nevizitate)}
          />
          {autentificat ? (
            <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
          ) : (
            <p className="doar-citire">
              Ești vizitator. Intră în cont ca să adaugi, să marchezi sau să ștergi destinații.
            </p>
          )}
          <Cautare valoare={textCautare} onChange={setTextCautare} />

          {destinatii.length === 0 && (
            <p className="gol">
              Nu există nicio destinație.<br />
              Adaugă prima din formular.
            </p>
          )}

          {destinatii.length > 0 && afisate.length === 0 && (
            <p className="gol">
              Niciun rezultat pentru „{textCautare}”.
            </p>
          )}

          {destinatii.length > 0 && afisate.length > 0 && (
            <ListaDestinatii
              destinatii={afisate}
              onToggle={handleToggle}
              onSterge={handleDelete}
              autentificat={autentificat}
            />
          )}
        </>
      )}
    </main>
  )
}