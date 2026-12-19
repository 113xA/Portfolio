import type { Metadata } from 'next'
import NotFound from '../not-found'

// The 404 as a real page, so the static copy can serve it as 404.html.
export const metadata: Metadata = { title: '404', robots: { index: false, follow: true } }

export default NotFound
