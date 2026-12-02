import { addDoc, arrayRemove, collection, deleteDoc, doc, getDoc, updateDoc } from 'firebase/firestore'
import { isAfter } from 'date-fns'
import { db } from './firebase'
import { GameFullError, assertGameHasSpot, isOverCapacity } from './gameCapacity'

export interface TempAvulso {
  id: string
  name: string
  addedBy: string
  addedByName: string
  gameId: string
  createdAt: string
  paid?: boolean
}

export const TEMP_AVULSO_NAME_MAX = 40

// No time, o avulso temporário aparece como `temp_<docId>`
export const tempAvulsoLineupId = (id: string) => `temp_${id}`

// Janela do "+ Avulso Temp": terça 16h → quarta 21h20 (20min depois de fechar a lista,
// é o recurso pra repor alguém em cima da hora)
export function isAvulsoWindowOpen(gameDate: Date): boolean {
  const opens = new Date(gameDate)
  opens.setDate(gameDate.getDate() - 1)
  opens.setHours(16, 0, 0, 0)
  const closes = new Date(gameDate)
  closes.setHours(21, 20, 0, 0)
  const now = new Date()
  return isAfter(now, opens) && !isAfter(now, closes)
}

// Grava o avulso só se houver vaga. Se outra pessoa pegou a última vaga ao mesmo
// tempo e a lista passou de 16, apaga o que acabou de gravar e lança GameFullError.
export async function addTempAvulso(params: {
  gameId: string
  name: string
  addedBy: string
  addedByName: string
}): Promise<void> {
  const name = params.name.trim().slice(0, TEMP_AVULSO_NAME_MAX)
  if (!name) throw new Error('Nome vazio')
  await assertGameHasSpot(params.gameId)
  const ref = await addDoc(collection(db, 'avulsos_temp'), {
    name,
    addedBy: params.addedBy,
    addedByName: params.addedByName,
    gameId: params.gameId,
    createdAt: new Date().toISOString()
  })
  if (await isOverCapacity(params.gameId)) {
    await deleteDoc(ref)
    throw new GameFullError()
  }
}

export class TempAvulsoEscaladoError extends Error {
  constructor() {
    super('Avulso já está escalado. Peça a um admin para remover.')
    this.name = 'TempAvulsoEscaladoError'
  }
}

// Remove o avulso e, se ele estiver em um time, tira também da escalação —
// senão o time fica com um `temp_<id>` órfão. Lê a escalação na hora (não do cache).
// Só admin mexe na escalação (firestore.rules), então quem adicionou só remove
// enquanto o avulso não estiver escalado.
export async function removeTempAvulso(params: { id: string; gameId: string; isAdmin: boolean }): Promise<void> {
  const lineupId = tempAvulsoLineupId(params.id)
  const lineupRef = doc(db, 'lineups', params.gameId)
  const lineupSnap = await getDoc(lineupRef)
  const lineup = lineupSnap.exists() ? lineupSnap.data() as { blue?: string[]; black?: string[] } : {}
  const inBlue = (lineup.blue ?? []).includes(lineupId)
  const inBlack = (lineup.black ?? []).includes(lineupId)
  if (inBlue || inBlack) {
    if (!params.isAdmin) throw new TempAvulsoEscaladoError()
    await updateDoc(lineupRef, {
      ...(inBlue && { blue: arrayRemove(lineupId) }),
      ...(inBlack && { black: arrayRemove(lineupId) }),
    })
  }
  await deleteDoc(doc(db, 'avulsos_temp', params.id))
}
