import React from 'react';
import { Loading } from '../components/ui';

// O redirecionamento real acontece em app/_layout.tsx conforme a sessão/perfil.
export default function Index() {
  return <Loading label="Iniciando FitTrainer..." />;
}
