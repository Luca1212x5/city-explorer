import jwt from 'jsonwebtoken'

export function cereToken(req, res, next) {
  const antet = req.headers.authorization ?? ''
  if (!antet.startsWith('Bearer ')) {
    return res.status(401).json({ eroare: 'Lipsește tokenul.' })
  }

  const token = antet.slice(7)

  try {
    const continut = jwt.verify(token, process.env.JWT_SECRET)
    req.utilizator = continut
    next()
  } catch {
    return res.status(401).json({ eroare: 'Token invalid sau expirat.' })
  }
}