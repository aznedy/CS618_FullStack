import { Outlet } from 'react-router-dom'
import { NewPostToast } from './NewPostToast.jsx'

// Wraps every page, so the new-recipe popup shows on every page.
export function RootLayout() {
  return (
    <>
      <Outlet />
      <NewPostToast />
    </>
  )
}
