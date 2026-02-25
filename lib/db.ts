import type { Pool, PoolConnection, RowDataPacket } from "mysql2/promise"

// Database connection pool configuration
// Uses environment variables for security - no hardcoded credentials
// Supports multiple clients with different databases using prefixed env vars

const pools: Map<string, Pool> = new Map()

// Lazy initialization of the database pool per client
// This prevents connection issues during build/SSR
function getPool(clientPrefix: string = "MYSQL"): Pool {
  const cacheKey = clientPrefix.toUpperCase()
  
  if (!pools.has(cacheKey)) {
    // Construir o prefixo das variáveis de ambiente
    const prefix = clientPrefix.toUpperCase()
    
    // Tentar com prefixo específico, senão fallback para MYSQL_ (backward compatibility)
    let host = process.env[`${prefix}_DB_HOST`]
    let port = Number(process.env[`${prefix}_DB_PORT`]) || 3306
    let database = process.env[`${prefix}_DB_DATABASE`]
    let user = process.env[`${prefix}_DB_USER`]
    let password = process.env[`${prefix}_DB_PASSWORD`]

    // Fallback para CHAPP_* (compatibilidade com variáveis renomeadas recentemente)
    if (!host && prefix === "GETEMPRESTIMOS") {
      host = process.env.CHAPP_DB_HOST
      database = process.env.CHAPP_DB_DATABASE
      user = process.env.CHAPP_DB_USER
      password = process.env.CHAPP_DB_PASSWORD
      port = Number(process.env.CHAPP_DB_PORT) || 3306
    }

    // Fallback para MYSQL_* se o prefixo específico não existir
    if (!host && prefix !== "MYSQL") {
      console.log(`[v0] ${prefix}_DB_HOST not found, trying MYSQL_DB_HOST fallback...`)
      host = process.env.MYSQL_DB_HOST || process.env.MYSQL_HOST
      database = process.env.MYSQL_DB_DATABASE || process.env.MYSQL_DATABASE
      user = process.env.MYSQL_DB_USER || process.env.MYSQL_USER
      password = process.env.MYSQL_DB_PASSWORD || process.env.MYSQL_PASSWORD
      port = Number(process.env.MYSQL_DB_PORT || process.env.MYSQL_PORT) || 3306
    }

    console.log(`[v0] Database config for ${prefix}:`, {
      host: host ? "✓" : "✗",
      port,
      database: database ? "✓" : "✗",
      user: user ? "✓" : "✗",
      password: password ? "✓" : "✗",
    })

    if (!host || !database || !user || !password) {
      console.error(`[v0] Missing database credentials for ${prefix}. Please set environment variables:`)
      console.error(`${prefix}_DB_HOST or MYSQL_DB_HOST`)
      console.error(`${prefix}_DB_DATABASE or MYSQL_DB_DATABASE`)
      console.error(`${prefix}_DB_USER or MYSQL_DB_USER`)
      console.error(`${prefix}_DB_PASSWORD or MYSQL_DB_PASSWORD`)
      throw new Error(`Missing database credentials for ${prefix}`)
    }

    // Dynamic import to avoid issues during build
    const mysql = require("mysql2/promise")
    const pool = mysql.createPool({
      host,
      port,
      database,
      user,
      password,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    })

    pools.set(cacheKey, pool)
    console.log(`[v0] Database pool created successfully for ${prefix}`)
  }
  
  return pools.get(cacheKey)!
}

// Export function to get the pool
export { getPool }

// Helper function to get a connection from the pool
export async function getConnection(clientPrefix: string = "MYSQL"): Promise<PoolConnection> {
  return await getPool(clientPrefix).getConnection()
}

// Helper function to execute a query and release the connection
export async function query<T = RowDataPacket[]>(
  sql: string, 
  params?: unknown[], 
  clientPrefix: string = "MYSQL"
): Promise<T> {
  const [results] = await getPool(clientPrefix).execute(sql, params)
  return results as T
}
