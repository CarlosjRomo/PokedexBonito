<script setup>
// props de la tarjeta
const props = defineProps({
  pokemon: { type: Object, required: true }, // { id, name, image, link }
  isMine: { type: Boolean, default: false }  // marca si es de mi coleccion
})

// eventos al padre
const emit = defineEmits([
  'toggle-mine',   // agrega o quita de mis pokemones
  'show-details'   // abre el modal de detalles
])
</script>

<template>
  <div class="card">
    <h3 class="title">#{{ pokemon.id }} — {{ pokemon.name }}</h3>

    <!-- imagen oficial -->
    <img
      class="art"
      :src="pokemon.image"
      :alt="pokemon.name"
      width="120"
      height="120"
      loading="lazy"
    />

    <!-- acciones: ver detalles y agregar/quitar -->
    <div class="actions">
      <button @click="emit('show-details', pokemon.id)">
        Detalles
      </button>

      <button @click="emit('toggle-mine', pokemon)">
        {{ isMine ? 'Quitar' : 'Agregar' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.card{
  border:1px solid #e5e7eb;
  padding:1rem;
  border-radius:.75rem;
  background:#ffffff;
  color:#111;
  box-shadow: 0 2px 8px rgba(0,0,0,.04);
}
.title{ margin:.1rem 0 .6rem 0; text-transform:capitalize; }
.art{
  display:block;
  background:#f8fafc;
  border-radius:.5rem;
  padding:.25rem;
  object-fit:contain;
}
.actions{
  margin-top:.6rem;
  display:flex; flex-wrap:wrap; gap:.5rem; align-items:center;
}
.actions button{
  padding:.45rem .75rem;
  border:1px solid #d1d5db;
  background:#f3f4f6;
  color:#111;
  border-radius:.5rem;
  cursor:pointer;
}
.actions button:hover{ filter:brightness(1.05); }
</style>
