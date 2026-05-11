import type { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  return res.status(501).json({
    error: 'Screenshot capture requires browser binaries. Using high-fidelity table reconstruction instead.',
  });
}
