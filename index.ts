/**
 * Multi-Tenant Middleware
 * University Strategy OS
 *
 * Reads institution slug from subdomain or path and injects into request headers.
 * Protected routes: /builder, /cockpit, /analytics, /reports, /api/*
 * Public routes: /, /login, /register, /onboarding
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

const PUBLIC_PATHS = ['/', '/login', '/register', '/onboarding', '/api/health']
const PROTECTED_PREFIXES = ['/builder', '/cockpit', '/analytics', '/reports']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const response = NextResponse.next({
    request: { headers: new Headers(request.headers) },
  })

  // ── 1. Supabase session management ───────────────────────────────────────
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value)
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // ── 2. Resolve institution slug (subdomain-first, path-fallback) ─────────
  const hostname = request.headers.get('host') ?? ''
  const subdomain = extractSubdomain(hostname)
  let institutionSlug = subdomain

  if (!institutionSlug) {
    // Fallback: /i/[slug]/... path convention
    const pathMatch = pathname.match(/^\/i\/([a-z0-9-]+)(\/.*)?$/)
    if (pathMatch) {
      institutionSlug = pathMatch[1]
    }
  }

  // Inject slug into request headers for server components
  if (institutionSlug) {
    response.headers.set('x-institution-slug', institutionSlug)
  }

  // ── 3. Auth guard for protected routes ───────────────────────────────────
  const isPublicPath = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'))
  const isApiRoute = pathname.startsWith('/api/')
  const isProtectedPath = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))

  if (!isPublicPath && !user) {
    // Not authenticated — redirect to login
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // ── 4. Onboarding gate ───────────────────────────────────────────────────
  // If authenticated but no institution, redirect to onboarding
  if (user && isProtectedPath && !institutionSlug) {
    return NextResponse.redirect(new URL('/onboarding', request.url))
  }

  // ── 5. Inject user/institution context into API routes ───────────────────
  if (user && isApiRoute) {
    response.headers.set('x-user-id', user.id)
    response.headers.set('x-user-email', user.email ?? '')
  }

  return response
}

// ─────────────────────────────────────────────────────────────────────────────

function extractSubdomain(hostname: string): string | null {
  // Strip port
  const host = hostname.split(':')[0]

  // Known root domains (add your production domain here)
  const rootDomains = [
    'localhost',
    'strategyos.app',
    'university-strategy-os.vercel.app',
  ]

  for (const root of rootDomains) {
    if (host === root) return null
    if (host.endsWith(`.${root}`)) {
      const sub = host.slice(0, -(root.length + 1))
      // Ignore 'www' and 'staging' as subdomains
      if (sub && !['www', 'staging', 'app'].includes(sub)) {
        return sub
      }
    }
  }

  return null
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico, robots.txt
     */
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|.*\\.png$|.*\\.svg$).*)',
  ],
}
