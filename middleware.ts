import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

const publicRoutesMatcher = createRouteMatcher([
  '/login(.*)',
  '/signup(.*)',
  '/otp(.*)',
  '/sso-callback(.*)',
])

const dashboardRoute = '/dashboard'

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth()
  const url = req.nextUrl

  // If user is authenticated
  if (userId) {
    // Redirect from public routes to dashboard
    if (publicRoutesMatcher(req) || url.pathname === '/') {
      return NextResponse.redirect(new URL(dashboardRoute, req.url))
    }
  } else {
    // If user is not authenticated and trying to access protected route
    if (!publicRoutesMatcher(req)) {
      return NextResponse.redirect(new URL('/login', req.url))
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}