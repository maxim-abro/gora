<template>
  <NuxtLayout name="default">
    <section class="account-scene" aria-labelledby="account-head">
      <div class="shell">
        <div class="auth-content" :class="{ 'profile-content': $route.name === 'account' }">
          <slot />
        </div>
      </div>
    </section>
  </NuxtLayout>
</template>

<style>
.account-scene {
  flex: 1; position: relative; isolation: isolate; display: flex; align-items: center;
  min-height: 36rem; background: #070c15; overflow: hidden;
}
.account-scene::before, .account-scene::after { content: ''; position:absolute; inset:0; z-index:-1; }
.account-scene::before { background: url('/art/mountain.webp') 82% 50%/cover no-repeat; }
.account-scene::after {
  background: linear-gradient(90deg, #080c14 3%, #080c14ef 25%, #080c14c2 38%, transparent 65%),
    linear-gradient(0deg, #090b10 0%, transparent 23%);
}
.auth-content { width: min(100%, 27rem); padding-block:clamp(2.6rem, 5vw, 5.5rem); }
.auth-content .page-title { font-size:clamp(1.65rem, 2.55vw, 2.15rem); line-height:1.18; }
.auth-content .alien { flex:none; font-size:.86em; }
.auth-desc, .auth-info, .auth-error { font-size:.95rem; line-height:1.65; margin-top:1.15rem; overflow-wrap:anywhere; }
.auth-desc { color:#c4cad6; }
.auth-desc b { color:white; }
.auth-info { color:var(--color-accent); }
.auth-error { color:#ffaaa6; }
.auth-form { display:grid; gap:1.25rem; margin-top:1.9rem; }
.auth-field { display:grid; gap:.5rem; font-size:.91rem; font-weight:600; }
.auth-field small { color:var(--color-muted); font-size:.8rem; font-weight:500; }
.input-box {
  display:flex; align-items:center; gap:.8rem; background:#111620f7; border:1px solid #383e49; border-radius:.8rem;
  min-height:3.25rem; padding-inline:1rem .45rem; color:#a4aeba;
}
.input-box:focus-within { border-color:var(--color-accent); box-shadow:0 0 0 3px #80ed4517; }
.input-box input { flex:1; width:100%; min-width:0; color:white; font-weight:500; font-size:1rem; padding-block:.75rem; outline:none; }
.input-box input::placeholder { color:#81899b; }
.auth-link { font-size:.9rem; color:var(--color-accent); font-weight:600; }
.auth-link:hover { text-decoration:underline; text-underline-offset:4px; }
.forgot-link { position:absolute; right:0; top:0; font-size:.84rem; }
.auth-switch { display:flex; flex-wrap:wrap; gap:.4rem; align-items:center; justify-content:center; color:#b5bdcb; margin-top:1.5rem; font-size:.9rem; }
.back-link { display:inline-flex; align-items:center; gap:.45rem; font-size:.9rem; color:#b8bfcb; margin-bottom:1.4rem; }
.back-link:hover { color:white; }
.auth-content button:disabled { opacity:.65; }
.identity { display:flex; gap:1rem; align-items:center; margin-block:1.8rem; }
.initial { display:grid; place-items:center; flex:none; width:3.25rem; height:3.25rem; border:1px solid #80ed4540; color:var(--color-accent); background:#80ed4519; border-radius:50%; font-size:1.35rem; font-weight:bold; }
.break-anywhere { overflow-wrap:anywhere; }
@media (max-width:1100px) {
  .account-scene::after { background:linear-gradient(90deg, #070b14fa 0%, #070b14dc 42%, transparent 90%),linear-gradient(0deg,#090b10,transparent 25%); }
  .account-scene::before { background-position:75% 50%; }
}
@media (max-width:760px) {
  .account-scene { align-items:flex-start; min-height:auto; background:var(--color-base); }
  .account-scene::before { height:clamp(10rem,42vw,14rem); background-position:90% 35%; mask-image:linear-gradient(black 45%,transparent); }
  .account-scene::after { display:none; }
  .auth-content { margin-inline:auto; padding-block:clamp(8.3rem,33vw,11rem) 2.7rem; }
  .auth-form { margin-top:1.35rem; gap:1rem; }
  .auth-content .back-link { margin-bottom:1rem; }
}
.auth-content.profile-content { width: 100%; padding-block: clamp(2.2rem, 4vw, 4rem); }
.account-scene:has(.profile-content) { background: var(--color-base); align-items: start; }
.account-scene:has(.profile-content)::before {
  height: 34rem; background-position: 65% 44%; mask-image: linear-gradient(black 30%, transparent);
}
.account-scene:has(.profile-content)::after {
  background: linear-gradient(90deg, #090b10f7, #090b10bb 40%, #090b1036);
}
@media (max-width:760px) {
  .account-scene:has(.profile-content)::before { height: 23rem; background-position: 90% 35%; }
  .account-scene:has(.profile-content)::after { display: block; background: linear-gradient(90deg, #090b10f2, #090b1066); }
}
</style>
