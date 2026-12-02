import { doc, getDoc } from 'firebase/firestore'
import { db } from './firebase'

// Mínimo de confirmados (qualquer tipo, avulso temporário incluso) para ter jogo — 6 por time
export const MIN_JOGADORES_JOGO = 12

// Automações valem só daqui pra frente: o saldo do caixinha foi conferido em 02/12/2026
export const GOLEIRO_AUTO_DESDE = '2026-12-02' // primeiro jogo (game_id) que debita goleiro
export const CDI_AUTO_DESDE = '2026-11'        // primeiro mês que rende CDI (lançado no dia 5 do mês seguinte)

export interface CaixinhaConfig {
  quadraCost: number
  mensalistaValue: number
  avulsoValue: number
  saldoInicial: number
  goleiroCost: number
}

export const DEFAULT_CAIXINHA_CONFIG: CaixinhaConfig = {
  quadraCost: 880,
  mensalistaValue: 80,
  avulsoValue: 22,
  saldoInicial: 1082,
  goleiroCost: 90,
}

const num = (v: unknown, fallback: number): number =>
  typeof v === 'number' && isFinite(v) ? v : fallback

// Única leitura de config/caixinha. Todas as telas usam a mesma queryKey ['caixinha-config'],
// então precisam usar esta mesma função — senão uma tela grava no cache um formato
// diferente e a outra lê campos faltando
export async function fetchCaixinhaConfig(): Promise<CaixinhaConfig> {
  const snap = await getDoc(doc(db, 'config', 'caixinha'))
  const d = snap.exists() ? snap.data() : {}
  const def = DEFAULT_CAIXINHA_CONFIG
  return {
    quadraCost: num(d.quadraCost, def.quadraCost),
    mensalistaValue: num(d.mensalistaValue, def.mensalistaValue),
    avulsoValue: num(d.avulsoValue, def.avulsoValue),
    saldoInicial: num(d.saldoInicial, def.saldoInicial),
    goleiroCost: num(d.goleiroCost, def.goleiroCost),
  }
}
