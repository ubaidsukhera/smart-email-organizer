export function isCrossOrigin(req) {
  const origin = req.get('Origin')
  const site = req.get('Sec-Fetch-Site')
  return site === 'cross-site' || site === 'same-site' || (origin && origin !== `${req.protocol}://${req.get('Host')}`)
}
