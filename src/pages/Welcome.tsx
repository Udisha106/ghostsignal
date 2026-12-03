import { Link } from 'react-router-dom'
import { PagePlaceholder } from '../components/PagePlaceholder'

export default function Welcome() {
  return (
    <PagePlaceholder title="Welcome" milestone="Milestone 4">
      Offline-first emergency messages by QR code.
      <Link
        to="/create-identity"
        className="mt-4 inline-flex min-h-11 items-center rounded-md bg-pager-500 px-4 font-mono text-sm font-semibold uppercase tracking-wider text-ink-950 hover:bg-pager-400"
      >
        Get started
      </Link>
    </PagePlaceholder>
  )
}