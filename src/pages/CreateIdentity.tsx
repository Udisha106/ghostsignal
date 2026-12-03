import { Link } from 'react-router-dom'
import { PagePlaceholder } from '../components/PagePlaceholder'

export default function CreateIdentity() {
  return (
    <PagePlaceholder title="Create identity" milestone="Milestone 4">
      Identity creation will call Developer 2's agreed function. Nothing is generated here.
      <Link
        to="/dashboard"
        className="mt-4 inline-flex min-h-11 items-center rounded-md border border-ink-600 bg-ink-800 px-4 font-mono text-sm font-semibold uppercase tracking-wider text-ink-50 hover:bg-ink-700"
      >
        Continue (mock)
      </Link>
    </PagePlaceholder>
  )
}