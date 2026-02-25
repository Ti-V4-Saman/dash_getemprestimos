# Como Adicionar Novos Clientes ao Chapp

Este guia explica como adicionar novos clientes com seus próprios bancos de dados ao sistema.

## Estrutura de Variáveis de Ambiente

Cada cliente deve ter suas próprias credenciais de banco de dados definidas no arquivo `.env` com um prefixo único:

```env
# Pirikito Tennis
PIRIKITO_DB_HOST=seuip
PIRIKITO_DB_USER=seuuser
PIRIKITO_DB_PASSWORD=suasenha
PIRIKITO_DB_DATABASE=seudb

# Exemplo: Novo Cliente
CLIENTE_NOVO_DB_HOST=seu_host
CLIENTE_NOVO_DB_USER=seu_usuario
CLIENTE_NOVO_DB_PASSWORD=sua_senha
CLIENTE_NOVO_DB_DATABASE=seu_database
```

## Passos para Adicionar um Novo Cliente

### 1. Adicionar Variáveis de Ambiente

No arquivo `.env` na raiz do projeto, adicione as 4 variáveis necessárias com o prefixo do cliente:

```env
[PREFIXO]_DB_HOST=
[PREFIXO]_DB_USER=
[PREFIXO]_DB_PASSWORD=
[PREFIXO]_DB_DATABASE=
```

### 2. Configurar o Cliente em `/lib/clients.ts`

Adicione o novo cliente no array `clients`:

```typescript
{
  id: "3",
  name: "Nome do Cliente",
  slug: "slug-do-cliente", // URL será /slug-do-cliente
  description: "Descrição do Dashboard",
  image: "https://url-da-imagem.com/logo.jpg", // Opcional
  dbPrefix: "PREFIXO", // Mesmo prefixo usado no .env
}
```

### 3. Criar Arquivo de Funções de Dados

Crie um novo arquivo `/lib/[cliente]-data.ts` baseado no `pirikito-data.ts`:

```typescript
import { query } from "./db"
import type { Campaign, FunnelData } from "./mock-data"

// Prefixo do banco de dados (deve corresponder ao .env)
const DB_PREFIX = "CLIENTE_NOVO"

// Funções para buscar dados
export async function getClienteNovoKpis(startDate?: string, endDate?: string) {
  try {
    // Suas queries aqui
    const results = await query<any[]>(
      `SELECT * FROM seu_database.sua_tabela`,
      undefined,
      DB_PREFIX // SEMPRE passar o prefixo
    )
    
    // Processar e retornar dados
    return {
      investimento: 0,
      vendas: 0,
      // ... outros KPIs
    }
  } catch (error) {
    console.error("[v0] Erro ao buscar dados:", error)
    return { investimento: 0, vendas: 0 }
  }
}

// Outras funções necessárias...
```

### 4. Criar API Route

Crie `/app/api/[cliente]/data/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server"
import {
  getClienteNovoKpis,
  // ... outras funções
} from "@/lib/cliente-novo-data"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get("startDate") || undefined
    const endDate = searchParams.get("endDate") || undefined

    const [kpis, /* outros dados */] = await Promise.all([
      getClienteNovoKpis(startDate, endDate),
      // ... outras chamadas
    ])

    return NextResponse.json({
      investimento: kpis.investimento,
      vendas: kpis.vendas,
      // ... outros dados
    })
  } catch (error) {
    console.error("[v0] Erro na API:", error)
    return NextResponse.json(
      { error: "Erro ao buscar dados" },
      { status: 500 }
    )
  }
}
```

### 5. Atualizar o Wrapper do Dashboard

No arquivo `/components/client-dashboard-wrapper.tsx`, adicione lógica para identificar o novo cliente:

```typescript
useEffect(() => {
  const fetchFilteredData = async () => {
    let apiUrl = ""
    
    if (clientSlug === "pirikito-tennis") {
      apiUrl = "/api/pirikito/data"
    } else if (clientSlug === "novo-cliente") {
      apiUrl = "/api/novo-cliente/data"
    } else {
      return // Cliente não implementado
    }

    const response = await fetch(
      `${apiUrl}?startDate=${startStr}&endDate=${endStr}`
    )
    // ... resto do código
  }
}, [startDate, endDate, clientSlug])
```

## Importante

- **SEMPRE** passe o `DB_PREFIX` como terceiro parâmetro na função `query()`
- **NÃO** compartilhe o arquivo `.env` - cada ambiente deve ter o seu próprio
- Reinicie o servidor Next.js após modificar o `.env`
- Teste a conexão verificando os logs no console: `[v0] Database config for [PREFIXO]`

## Estrutura de Banco de Dados Esperada

Cada cliente deve ter tabelas similares a:
- `bd_google_ads` - Dados de campanhas do Google Ads
- `bd_meta_ads` - Dados de campanhas do Meta Ads
- `dados_crm` - Dados do funil de vendas/CRM

As colunas e estrutura podem variar, mas as queries devem ser adaptadas conforme necessário.
