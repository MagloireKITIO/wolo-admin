import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware pour protéger les routes admin
 * Routes protégées : tout sous /dashboard/*
 * Routes publiques : /login
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Vérifier si on a un token (accessToken dans les cookies ou on vérifie via un cookie custom)
  const accessToken = request.cookies.get('accessToken')?.value;

  // Routes protégées (dashboard et tout ce qui est en dessous)
  const isProtectedRoute = pathname.startsWith('/dashboard');

  // Route de login
  const isLoginRoute = pathname === '/login';

  // Si on essaie d'accéder à une route protégée sans token
  if (isProtectedRoute && !accessToken) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Si on essaie d'accéder au login avec un token (déjà connecté)
  if (isLoginRoute && accessToken) {
    const dashboardUrl = new URL('/dashboard', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

/**
 * Configuration du middleware
 * Matcher : routes à protéger
 */
export const config = {
  matcher: [
    /*
     * Match toutes les routes sauf :
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|public).*)',
  ],
};
