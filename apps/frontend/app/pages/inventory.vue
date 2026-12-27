<template>
  <CosmeticShop :key="$route.query.tab === 'craft' ? 'craft' : 'wardrobe'" wardrobe />
</template>
