// src/lib/cloud.js
import { db, ensureAnonAuth } from './firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'

const SUBCOL = 'data'
const DOC = 'mine'

export async function saveMyIdsCloud(ids) {
  const user = await ensureAnonAuth()
  const ref = doc(db, 'users', user.uid, SUBCOL, DOC)
  await setDoc(ref, { ids: Array.isArray(ids) ? ids : [], updatedAt: Date.now() })
}

export async function loadMyIdsCloud() {
  const user = await ensureAnonAuth()
  const ref = doc(db, 'users', user.uid, SUBCOL, DOC)
  const snap = await getDoc(ref)
  if (!snap.exists()) return []
  const data = snap.data()
  return Array.isArray(data.ids) ? data.ids : []
}
