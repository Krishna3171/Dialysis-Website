import TaskPage from '../components/layout/TaskPage.jsx'
import Button from '../components/ui/Button.jsx'

export default function NotFoundPage() {
  return (
    <TaskPage title="Page not found" intro="The link may be old or mistyped.">
      <div>
        <Button to="/">Go to the home page</Button>
      </div>
    </TaskPage>
  )
}
