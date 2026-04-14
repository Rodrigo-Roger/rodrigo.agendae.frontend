# Agendae Front

Frontend em React + TypeScript + Vite para autenticacao por sessao e operacoes de agenda.

## Estrutura

- `src/services/http.ts`: cliente HTTP base com `credentials: 'include'` e CSRF automatico
- `src/services/auth.ts`: autenticacao e sessao
- `src/features/clinic/`: dominio de procedimentos, profissionais e agendamentos
- `src/pages/`: telas principais da aplicacao

## Ambiente

1. Crie o arquivo local:

```bash
cp .env.example .env
```

2. Configure o backend:

```env
VITE_API_URL="http://localhost:8000"
```

3. Rode a aplicacao:

```bash
npm run dev
```

No desenvolvimento, o Vite faz proxy de `/auth/*` e `/api/*` para `VITE_API_URL`.

## Fluxo de API

- Auth usa sessao baseada em cookie
- Escritas (`POST`, `PUT`, `PATCH`, `DELETE`) enviam CSRF automaticamente
- Endpoints da clinica ficam centralizados em `src/features/clinic/api.ts`

## Verificacao

```bash
npm run lint
npm run build
```
