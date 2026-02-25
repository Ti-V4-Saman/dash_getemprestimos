import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        disallow: [
          '/',
          '/admin-v4saman',
          '/pirikito-tennis',
          '/api/',
          '/*', // Bloquear todos os caminhos
        ],
      },
    ],
  }
}
