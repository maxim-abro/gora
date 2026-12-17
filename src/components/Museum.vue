<script setup lang="ts">
import { ref } from 'vue'

const exhibits = [
  {
    name: 'Модем',
    text: 'В квартире одна телефонная линия. Ты в интернете, а мама ждёт важного звонка. До конца загрузки любимой песни ещё полчаса.',
    action: 'Снять трубку',
    result: 'Соединение прервано. Загружено 98 %.',
  },
  {
    name: 'Аська',
    text: 'После школы первым делом заходишь в ICQ. В списке контактов загораются зелёные цветочки. Пора выбрать статус на вечер.',
    action: 'Поставить статус',
    result: 'Отошёл на пять минут. Если что, я в рейде до полуночи.',
  },
  {
    name: 'Гостевая книга',
    text: 'Ты сделал первую домашнюю страничку. На фоне звёзды, в углу крутится конверт. В гостевой уже есть новая запись!',
    action: 'Прочитать запись',
    result: '«Привет из 2007-го! Классный сайт, заходи и ко мне. Баннеры меняем?»',
  },
]
const index = ref(0)
const revealed = ref(false)

function next() {
  index.value = (index.value + 1) % exhibits.length
  revealed.value = false
}
</script>

<template>
  <img src="/art/museum.webp" alt="Компьютер с ЭЛТ-монитором на столе" class="max-h-44 w-full rounded-xl object-cover" />
  <div aria-live="polite">
    <h3 class="mb-2">{{ exhibits[index].name }}</h3>
    <p class="text-muted">{{ exhibits[index].text }}</p>
    <p v-if="revealed" class="mt-4 rounded-lg bg-black/40 p-3 font-mono text-accent">{{ exhibits[index].result }}</p>
  </div>
  <div class="flex flex-wrap gap-3">
    <button v-if="!revealed" class="btn primary" @click="revealed = true">{{ exhibits[index].action }}</button>
    <button class="btn secondary" @click="next">{{ index === exhibits.length - 1 ? 'В начало' : 'Дальше' }}</button>
  </div>
</template>
