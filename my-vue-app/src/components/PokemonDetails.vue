<script setup>
// detalle modal con cache local para uso offline basico
import { ref, onMounted, watch } from 'vue'

// prop con el id de pokemon
const props = defineProps({ id: { type: Number, required: true } })

// evento para cerrar modal
const emit = defineEmits(['close'])

// estados de carga y datos
const loading = ref(true)
const error = ref('')
const data = ref(null)

// indica si el contenido mostrado vino de cache local
const fromCache = ref(false)

// clave de localStorage para cachear detalles
const CACHE_KEY = 'pokeCache_v1'

// lee objeto de cache o retorna objeto vacio
function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
  } catch {
    return {}
  }
}

// escribe detalle en cache bajo su id
function writeCache(id, obj) {
  const cache = readCache()
  cache[id] = { ts: Date.now(), data: obj }
  localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
}

// intenta recuperar detalle cacheado
function getCached(id) {
  const cache = readCache()
  return cache[id]?.data || null
}

// carga detalle con estrategia cache primero y red despues
async function load() {
  loading.value = true
  error.value = ''
  fromCache.value = false

  // si ya existe en cache, mostrar de inmediato
  const cached = getCached(props.id)
  if (cached) {
    data.value = cached
    fromCache.value = true
  } else {
    data.value = null
  }

  // intentar refrescar desde la red
  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${props.id}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()

    // parseo a un modelo simple para la vista
    const parsed = {
      id: json.id,
      name: json.name,
      height: json.height,
      weight: json.weight,
      types: (json.types || []).map(t => t.type.name),
      abilities: (json.abilities || []).map(a => ({
        name: a.ability.name,
        hidden: a.is_hidden
      })),
      stats: (json.stats || []).map(s => ({
        name: s.stat.name,
        value: s.base_stat
      })),
      sprite:
        json.sprites?.other?.['official-artwork']?.front_default ||
        json.sprites?.front_default || '',
      // audio del cry con fallback
      cry: json.cries?.latest || json.cries?.legacy || null
    }

    data.value = parsed
    fromCache.value = false
    writeCache(props.id, parsed)
  } catch (e) {
    // si no hay red y tampoco cache, mostrar error
    if (!data.value) {
      error.value = `No se pudo cargar el Pokemon #${props.id}: ${e.message}`
    }
  } finally {
    loading.value = false
  }
}

// cargar al montar y cuando cambie el id
onMounted(load)
watch(() => props.id, load)

// util para ancho de barras de stats
function statPercent(v) {
  const max = 255
  return Math.min(100, Math.round((v / max) * 100))
}

// colores suaves por tipo
const typeColors = {
  normal: '#e5e7eb', fire: '#fee2e2', water: '#dbeafe', grass: '#dcfce7',
  electric: '#fef9c3', ice: '#e0f2fe', fighting: '#fee2e2', poison: '#f5d0fe',
  ground: '#fde68a', flying: '#e9d5ff', psychic: '#ffe4e6', bug: '#f0fdf4',
  rock: '#f5f5f4', ghost: '#ede9fe', dragon: '#e0e7ff', dark: '#e5e7eb',
  steel: '#f1f5f9', fairy: '#ffe4f3'
}
</script>

<template>
  <!-- overlay que cierra al hacer click fuera del panel -->
  <div class="overlay" @click.self="emit('close')">
    <div class="panel">
      <button class="close" @click="emit('close')" aria-label="Cerrar">✕</button>

      <div v-if="loading && !data">Cargando…</div>
      <div v-else-if="error">{{ error }}</div>

      <div v-else>
        <!-- cabecera con imagen, nombre e info basica -->
        <header class="hdr">
          <img v-if="data.sprite" :src="data.sprite" :alt="data.name" />
          <div>
            <h2>#{{ data.id }} — {{ data.name }}</h2>
            <p class="muted">
              Altura: {{ data.height }} | Peso: {{ data.weight }}
              <span v-if="fromCache" class="cacheTag"> • (local)</span>
            </p>
            <div class="types">
              <span
                v-for="t in data.types"
                :key="t"
                class="chip"
                :style="{ background: typeColors[t] || '#eee' }"
              >
                {{ t }}
              </span>
            </div>
          </div>
        </header>

        <!-- habilidades con marca de oculta -->
        <section>
          <h3>Habilidades</h3>
          <ul class="list">
            <li v-for="ab in data.abilities" :key="ab.name">
              <span class="cap">{{ ab.name }}</span>
              <em v-if="ab.hidden" class="muted"> (oculta)</em>
            </li>
          </ul>
        </section>

        <!-- stats con barras -->
        <section class="stats">
          <h3>Stats base</h3>
          <div v-for="st in data.stats" :key="st.name" class="statrow">
            <div class="label cap">{{ st.name }}</div>
            <div class="bar">
              <div class="fill" :style="{ width: statPercent(st.value) + '%' }"></div>
            </div>
            <div class="val">{{ st.value }}</div>
          </div>
        </section>

        <!-- reproductor de audio del cry si existe -->
        <section v-if="data.cry" class="cry">
          <h3>Cry</h3>
          <audio :src="data.cry" controls></audio>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* overlay y panel modal */
.overlay{
  position:fixed; inset:0; background:rgba(0,0,0,.45);
  display:flex; align-items:flex-start; justify-content:center; padding:2rem;
  z-index: 50;
}
.panel{
  background:#fff; color:#111; border-radius:12px; padding:1rem 1.2rem;
  width:min(780px,95vw); box-shadow:0 10px 30px rgba(0,0,0,.3); position:relative;
}
.close{
  position:absolute; right:.6rem; top:.6rem; border:0; background:transparent;
  font-size:1.1rem; cursor:pointer
}

/* cabecera */
.hdr{ display:flex; gap:1rem; align-items:center; margin-bottom:.5rem }
.hdr img{ width:140px; height:140px; object-fit:contain }
h2{ margin:.2rem 0 }
h3{ margin:.6rem 0 .3rem 0 }
.muted{ opacity:.7 }
.cacheTag{ font-size:.9em }
.cap{ text-transform:capitalize }

/* chips de tipos */
.types{ display:flex; gap:.4rem; margin-top:.4rem; flex-wrap:wrap }
.chip{
  padding:.25rem .5rem; border-radius:999px; border:1px solid rgba(0,0,0,.05);
}

/* listas y stats */
.list{ margin:.2rem 0; padding-left:1.2rem }
.stats{ margin-top:.5rem }
.statrow{
  display:grid; grid-template-columns: 110px 1fr 44px; align-items:center;
  gap:.5rem; margin:.25rem 0;
}
.label{ font-size:.95rem }
.bar{
  height:10px; background:#f1f5f9; border-radius:999px; overflow:hidden;
  border:1px solid #e5e7eb;
}
.fill{
  height:100%; background:linear-gradient(90deg, #60a5fa, #22c55e);
}
.val{ text-align:right; font-variant-numeric: tabular-nums }

/* audio */
.cry{ margin-top:.6rem }
</style>
