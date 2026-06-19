# FitTrainer 🏋️

Aplicativo mobile (Android + iOS) para **personais, nutricionistas e clientes**, feito com **React Native + Expo (expo-router)** e backend **Supabase** (auth + Postgres + RLS).

O cliente encontra profissionais, vê **horários livres** e **valores**, **agenda** sessões e acompanha sua **ficha exclusiva de treino/dieta**. O profissional publica horários, gerencia agendamentos, vê seus clientes e monta as fichas.

## Funcionalidades

### Cliente
- Cadastro/login com perfil de **Cliente**
- Lista de profissionais (personais e nutricionistas) com busca e filtro
- Perfil do profissional: especialidade, **valor por sessão**, bio e **horários livres**
- Agendar horário livre (vira solicitação para o profissional)
- Minha agenda: acompanhar status (pendente/confirmado/concluído) e cancelar
- Minhas fichas: ver treinos e dietas montados para mim, item a item
- Editar perfil

### Personal / Nutricionista
- Cadastro/login com perfil profissional
- **Agenda**: confirmar, recusar ou concluir agendamentos
- **Horários**: abrir/fechar horários livres por dia (próximos 14 dias)
- **Clientes**: quem já agendou, com histórico e fichas
- **Fichas**: criar treino (exercícios: séries/reps/descanso) ou dieta (refeições/horários/alimentos) por cliente
- Perfil com **valor da sessão**, especialidade, cidade e bio

## Stack
- Expo SDK 56 + React Native 0.85 + TypeScript
- expo-router (navegação por arquivos, tabs por perfil)
- Supabase JS (`@supabase/supabase-js`) com sessão persistida em AsyncStorage
- Row Level Security em todas as tabelas

## Como rodar

```bash
cd fittrainer
npm install            # se ainda não instalou
npx expo start         # abre o Metro; leia o QR code no app Expo Go
# ou: npm run android | npm run ios | npm run web
```

> Use o app **Expo Go** (Android/iOS) e escaneie o QR code, ou rode em um emulador.

### Variáveis de ambiente
As credenciais ficam em `.env` (já preenchido para este projeto):

```
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```

A chave é a *publishable/anon* (pública por design — a segurança real está nas políticas RLS). Após editar o `.env`, reinicie com `npx expo start --clear`.

## Backend (Supabase)
- Projeto: **borapara-mobilidade** (tabelas com prefixo `ft_`, isoladas dos demais apps)
- Schema versionado em [`supabase/schema.sql`](supabase/schema.sql)
- Tabelas: `ft_profiles`, `ft_availability`, `ft_bookings`, `ft_plans`
- Um trigger cria o perfil automaticamente no cadastro (a partir do `ft_role` enviado no signup)

### ⚠️ Confirmação de e-mail
Por padrão o Supabase exige **confirmação de e-mail** antes do primeiro login. Para testar rápido, no painel do Supabase:
**Authentication → Providers/Sign In → Email → desative "Confirm email"**.
Se mantiver ativo, o app mostra um aviso e o usuário precisa clicar no link enviado por e-mail antes de entrar.

## Como testar o fluxo completo
1. Crie uma conta como **Personal** ou **Nutricionista**. Em *Perfil*, preencha valor da sessão, especialidade e bio.
2. Em *Horários*, abra alguns horários nos próximos dias.
3. Crie outra conta como **Cliente** (outro e-mail).
4. Na lista, abra o profissional, escolha um horário e agende.
5. Volte ao profissional: confirme o agendamento; em *Clientes*, monte uma ficha de treino/dieta.
6. No cliente, veja o status na *Agenda* e a ficha em *Fichas*.

## Estrutura
```
app/
  _layout.tsx          # AuthProvider + gate de navegação por perfil
  (auth)/              # login e cadastro
  (client)/            # abas do cliente (+ detalhe do profissional e da ficha)
  (pro)/               # abas do profissional (+ detalhe do cliente e nova ficha)
components/ui.tsx      # componentes visuais reutilizáveis
lib/                   # supabase, auth, tipos, tema, formatação
supabase/schema.sql    # schema do banco
```

## Próximos passos sugeridos
- Notificações push (expo-notifications) para novos agendamentos
- Upload de foto de perfil (Supabase Storage)
- Pagamento online (Stripe/Mercado Pago) na confirmação
- Chat cliente ↔ profissional
