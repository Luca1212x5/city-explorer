const API_URL = 'http://localhost:3000/api'

async function cereJson(cale, corp) {
  const response = await fetch(`${API_URL}${cale}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corp),
  })
  const date = await response.json()
  if (!response.ok) {
    throw new Error(date.eroare || `Serverul a răspuns cu ${response.status}`)
  }
  return date
}

export function inregistrare(email, parola) {
  return cereJson('/auth/inregistrare', { email, parola })
}

export function autentificare(email, parola) {
  return cereJson('/auth/autentificare', { email, parola })
}