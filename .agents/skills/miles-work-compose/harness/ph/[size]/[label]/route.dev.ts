import { ImageResponse } from 'next/og'
import { createElement } from 'react'

type Args = { params: Promise<{ size: string; label: string }> }

/** A grey frame with its label and size, for an artifact the media stage has not made yet. */
export async function GET(_request: Request, { params }: Args) {
  if (process.env.NODE_ENV === 'production') return new Response(null, { status: 404 })
  const { size, label } = await params
  const [width = 1920, height = 1080] = size.split('x').map(Number)
  return new ImageResponse(
    createElement(
      'div',
      {
        style: {
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          background: '#d4d4d4',
          color: '#404040',
          fontSize: Math.round(Math.min(width, height) / 14),
          border: '8px dashed #737373',
        },
      },
      createElement('div', { style: { display: 'flex', textAlign: 'center' } }, label),
      createElement('div', { style: { display: 'flex', opacity: 0.6 } }, `${width} × ${height}`),
    ),
    { width, height },
  )
}
