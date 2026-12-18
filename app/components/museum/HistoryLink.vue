<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
</script>

<template>
  <NuxtLink to="/museum/history" class="history-link">
    <svg viewBox="0 0 22 22" fill="currentColor" aria-hidden="true" shape-rendering="crispEdges">
      <path d="M1 1h17v1h1v1h1v1h1v17H1z"/>
      <path fill="#19462e" d="M4 1h13v8H4zm0 11h14v9H4zM2 18h1v2H2z"/>
      <path fill="#b7f694" d="M7 1h9v7H7zm-2 12h12v8H5z"/>
      <path fill="#19462e" d="M12 2h2v5h-2zm-5 13h8v1H7zm0 3h6v1H7z"/>
    </svg>
    <div>
      <h2>История Рунета</h2>
      <p>От первого письма до своей странички. Попробуй, как это работало.</p>
    </div>
    <span>1990–2000</span>
    <ArrowRight class="arrow" />
  </NuxtLink>
</template>

<style scoped>
.history-link {
  display: flex; align-items: center; gap: 1.5rem; padding: 1.35rem 1.7rem;
  margin-bottom: 1.5rem; border-radius: 1rem; color: var(--color-accent);
  border: 1px solid #80ed4542;
  background: linear-gradient(108deg, #17271f 0%, #101a1b 69%, transparent),
    repeating-linear-gradient(115deg, #8eff7c09 0 2px, transparent 2px 8px), #121e1c;
}
.history-link:hover { border-color: #80ed4599; }
.history-link > svg:first-child { width: 3.15rem; flex-shrink: 0; transform: rotate(-8deg); }
h2 { font-size: clamp(1.22rem, 2vw, 1.55rem); color: white; }
p { margin-top: .32rem; color: #c1cfc9; font-size: .91rem; line-height: 1.5; }
span { font: .86rem var(--font-pixel); white-space: nowrap; margin-left: auto; }
.arrow { flex-shrink: 0; transition: transform .2s; }
.history-link:hover .arrow { transform: translateX(.25rem); }
@media (max-width: 760px) {
  .history-link { display: grid; grid-template-columns: auto 1fr auto; gap: .5rem .9rem; padding: 1.1rem; margin-bottom: 1rem; }
  .history-link > svg:first-child { width: 2.5rem; grid-row: 1/3; }
  span { font-size: .68rem; grid-area: 1/2; margin: 0; }
  p { display: none; }
  .arrow { grid-area: 1/3/3; width: 1.2rem; }
}
@media (max-width: 365px) {
  .history-link { gap: .55rem; padding: .9rem .7rem; }
  .history-link > svg:first-child { width: 2rem; }
  h2 { font-size: 1.05rem; }
}
</style>
