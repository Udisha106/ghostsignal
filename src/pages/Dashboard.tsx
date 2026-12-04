import { Link } from 'react-router-dom'
import { PagePlaceholder } from '../components/PagePlaceholder'
import { useIdentity } from '../hooks/useIdentity'

export default function Dashboard() {
  const { identity } = useIdentity()
  return (
    <PagePlaceholder title="Dashboard" milestone="Milestone 6">
      Identity status, verified contacts, recent messages and send/receive actions.
      <p className="mt-3">
        Signed in as <span className="font-semibold">{identity?.displayName}</span>.{' '}
        <Link to="/identity" className="text-pager-400 underline">
          View identity
        </Link>
      </p>
    </PagePlaceholder>
  )
}