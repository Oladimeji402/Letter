import { issueSession, json } from '../lib/letters.js'

export default function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' })
  if (!process.env.LETTER_CREATE_PASSCODE || !process.env.LETTER_AUTH_SECRET) return json(res, 503, { error: 'The create passcode is not configured on this deployment yet.' })
  if (String(req.body?.passcode || '') !== process.env.LETTER_CREATE_PASSCODE) return json(res, 401, { error: 'That passcode did not match. Check it and try again.' })
  return json(res, 200, { credential: issueSession() })
}
