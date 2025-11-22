import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

export default async function Home() {
  const { userId } = await auth()

  // Always redirect to dashboard
  // Middleware will handle authentication and show login button if needed
  redirect('/dashboard')
}