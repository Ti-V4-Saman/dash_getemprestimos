import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Rate limiting em memória (para produção, use Redis/Upstash)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

// Configurações de rate limiting
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minuto
const MAX_REQUESTS_PER_WINDOW = 60 // 60 requisições por minuto por IP

function getRateLimitKey(request: NextRequest): string {
  // Pegar IP real considerando proxies
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0] : 
             request.headers.get('x-real-ip') || 
             'unknown'
  return `ratelimit:${ip}`
}

function checkRateLimit(key: string): { allowed: boolean; remaining: number } {
  const now = Date.now()
  const record = rateLimitMap.get(key)

  // Se não existe ou expirou, criar novo
  if (!record || now > record.resetTime) {
    rateLimitMap.set(key, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW
    })
    return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - 1 }
  }

  // Se excedeu o limite
  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return { allowed: false, remaining: 0 }
  }

  // Incrementar contador
  record.count++
  return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - record.count }
}

// Limpar registros antigos a cada 5 minutos
setInterval(() => {
  const now = Date.now()
  for (const [key, value] of rateLimitMap.entries()) {
    if (now > value.resetTime) {
      rateLimitMap.delete(key)
    }
  }
}, 5 * 60 * 1000)

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Bloquear rotas antigas que não devem mais existir
  if (pathname.startsWith('/admin-v4saman') || pathname.startsWith('/pirikito-tennis')) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  // Aplicar rate limiting em rotas de API
  if (pathname.startsWith('/api/')) {
    const rateLimitKey = getRateLimitKey(request)
    const { allowed, remaining } = checkRateLimit(rateLimitKey)

    if (!allowed) {
      console.log('[v0] Rate limit exceeded for:', rateLimitKey)
      return new NextResponse(
        JSON.stringify({ error: 'Too many requests. Please try again later.' }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': '60',
          },
        }
      )
    }

    // Adicionar headers de rate limit
    const response = NextResponse.next()
    response.headers.set('X-RateLimit-Limit', MAX_REQUESTS_PER_WINDOW.toString())
    response.headers.set('X-RateLimit-Remaining', remaining.toString())
    
    return response
  }

  // Headers de segurança para todas as rotas
  const response = NextResponse.next()
  
  // Prevenir clickjacking
  response.headers.set('X-Frame-Options', 'DENY')
  
  // XSS Protection
  response.headers.set('X-Content-Type-Options', 'nosniff')
  
  // Referrer Policy
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  
  // Permissions Policy
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
