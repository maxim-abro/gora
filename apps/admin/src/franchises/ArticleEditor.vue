<script setup lang="ts">
import { ref } from 'vue'
import { EditorContent, useEditor, type JSONContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { ElMessageBox } from 'element-plus'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  ImagePlus,
  Link,
  Undo2,
  Redo2,
  RemoveFormatting,
} from '@lucide/vue'
import type { ArticleNode } from '@gora/shared'

const model = defineModel<ArticleNode>({ required: true })
const props = defineProps<{
  images: Map<string, string>
  insertImage: (file: File) => Promise<string | undefined>
  busy: boolean
}>()
const picker = ref<HTMLInputElement>()
// Keep only the image ID in the document. An authenticated preview is
// rendered in the editing surface, never serialized into the article.
const LocalImage = Image.extend({
  parseHTML: () => [],
  renderHTML: ({ node }) => ['img', { src: props.images.get(node.attrs.src), alt: node.attrs.alt || '' }],
})
async function insert(file?: File, position?: number) {
  const e = editor.value
  if (!file || props.busy || !e) return
  const range = position ?? e.state.selection.from
  const id = await props.insertImage(file)
  if (id && !e.isDestroyed)
    e.chain()
      .focus()
      .setTextSelection(Math.min(range, e.state.doc.content.size))
      .setImage({ src: id, alt: '' })
      .run()
}
function choose() {
  const file = picker.value?.files?.[0]
  if (picker.value) picker.value.value = ''
  void insert(file)
}
const editor = useEditor({
  extensions: [
    StarterKit.configure({
      heading: { levels: [2, 3] },
      codeBlock: false,
      code: false,
      link: { openOnClick: false, autolink: false, linkOnPaste: false },
    }),
    LocalImage,
  ],
  content: model.value as JSONContent,
  editorProps: {
    attributes: { role: 'textbox', 'aria-label': 'Текст статьи', 'aria-multiline': 'true' },
    handlePaste: (_, event) => {
      const file = event.clipboardData?.files[0]
      if (!file) return false
      void insert(file)
      return true
    },
    handleDrop: (view, event) => {
      const file = event.dataTransfer?.files[0]
      if (!file) return false
      const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos
      void insert(file, pos)
      return true
    },
  },
  onUpdate: ({ editor }) => {
    model.value = editor.getJSON() as ArticleNode
  },
})
async function link() {
  const e = editor.value
  if (!e) return
  const answer = await ElMessageBox.prompt('Оставь строку пустой, чтобы убрать ссылку.', 'Ссылка', {
    inputValue: e.getAttributes('link').href ?? 'https://',
    inputPattern: /^(https?:\/\/[^\s]+)?$/i,
    inputErrorMessage: 'Укажи адрес с http:// или https://',
    confirmButtonText: 'Применить',
    cancelButtonText: 'Отмена',
  }).catch(() => null)
  if (!answer || e.isDestroyed) return
  const chain = e.chain().focus().extendMarkRange('link')
  if (answer.value) chain.setLink({ href: answer.value }).run()
  else chain.unsetLink().run()
}
const buttons = [
  {
    label: 'Заголовок',
    icon: Heading2,
    active: 'heading',
    level: 2,
    run: () => editor.value?.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    label: 'Подзаголовок',
    icon: Heading3,
    active: 'heading',
    level: 3,
    run: () => editor.value?.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    label: 'Жирный',
    icon: Bold,
    active: 'bold',
    run: () => editor.value?.chain().focus().toggleBold().run(),
  },
  {
    label: 'Курсив',
    icon: Italic,
    active: 'italic',
    run: () => editor.value?.chain().focus().toggleItalic().run(),
  },
  {
    label: 'Подчёркнутый',
    icon: Underline,
    active: 'underline',
    run: () => editor.value?.chain().focus().toggleUnderline().run(),
  },
  {
    label: 'Зачёркнутый',
    icon: Strikethrough,
    active: 'strike',
    run: () => editor.value?.chain().focus().toggleStrike().run(),
  },
  {
    label: 'Маркированный список',
    icon: List,
    active: 'bulletList',
    run: () => editor.value?.chain().focus().toggleBulletList().run(),
  },
  {
    label: 'Нумерованный список',
    icon: ListOrdered,
    active: 'orderedList',
    run: () => editor.value?.chain().focus().toggleOrderedList().run(),
  },
  {
    label: 'Цитата',
    icon: Quote,
    active: 'blockquote',
    run: () => editor.value?.chain().focus().toggleBlockquote().run(),
  },
  { label: 'Ссылка', icon: Link, active: 'link', run: link },
  { label: 'Вставить изображение', icon: ImagePlus, run: () => picker.value?.click() },
  {
    label: 'Очистить форматирование',
    icon: RemoveFormatting,
    run: () => editor.value?.chain().focus().unsetAllMarks().clearNodes().run(),
  },
  { label: 'Отменить', icon: Undo2, run: () => editor.value?.chain().focus().undo().run() },
  { label: 'Повторить', icon: Redo2, run: () => editor.value?.chain().focus().redo().run() },
]
function changeAlt(event: Event) {
  editor.value?.commands.updateAttributes('image', { alt: (event.target as HTMLInputElement).value })
}
</script>
<template>
  <div v-if="editor" class="writer">
    <div class="toolbar" role="group" aria-label="Форматирование">
      <button
        v-for="button in buttons"
        :key="button.label"
        type="button"
        :disabled="busy"
        :aria-label="button.label"
        :title="button.label"
        :aria-pressed="
          button.active
            ? editor.isActive(button.active, button.level ? { level: button.level } : {})
            : undefined
        "
        @mousedown.prevent
        @click="button.run()"
      >
        <component :is="button.icon" :size="17" />
      </button>
      <input
        ref="picker"
        hidden
        type="file"
        accept="image/png,image/jpeg,image/webp"
        aria-label="Картинка для статьи"
        @change="choose"
      />
    </div>
    <div v-if="editor.isActive('image')" class="alt">
      <input
        placeholder="Описание картинки для читателей"
        aria-label="Описание картинки"
        maxlength="260"
        :value="editor.getAttributes('image').alt"
        @input="changeAlt"
      />
      <button type="button" @click="editor.chain().focus().deleteSelection().run()">Удалить фото</button>
    </div>
    <EditorContent :editor="editor" />
  </div>
</template>
<style scoped>
.writer {
  background: #0e1219;
  border-radius: 12px;
  border: 1px solid var(--line);
  font-size: 15px;
  overflow-wrap: anywhere;
}
.writer:focus-within {
  border-color: var(--lime);
}
.toolbar,
.alt {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  padding: 8px;
  background: #1a202b;
  border-radius: 12px 12px 0 0;
  position: sticky;
  top: 0;
  z-index: 2;
}
.toolbar button {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  color: #cdd5e3;
  border-radius: 7px;
  background: transparent;
  border: 0;
}
.toolbar button:hover,
.toolbar button[aria-pressed='true'] {
  color: var(--lime);
  background: #31432f;
}
.alt {
  border-radius: 0;
  align-items: center;
  gap: 12px;
  top: 50px;
}
.alt button {
  background: transparent;
  color: #ff948b;
  border: none;
}
.alt input {
  min-width: 0;
  flex: 1;
  background: #0e1219;
  border: 1px solid var(--line);
  padding: 8px;
  color: white;
}
:deep(.tiptap) {
  outline: none;
  min-height: 230px;
  padding: 18px;
  font-size: 15px;
  line-height: 1.75;
  color: #e3e7ed;
}
:deep(.tiptap h2),
:deep(.tiptap h3) {
  line-height: 1.25;
  color: white;
  margin: 1.2em 0 0.65em;
  letter-spacing: -0.03em;
}
:deep(.tiptap h2) {
  font-size: 23px;
}
:deep(.tiptap h3) {
  font-size: 19px;
}
:deep(.tiptap p) {
  margin: 0.9em 0;
}
:deep(.tiptap blockquote) {
  margin-inline: 0;
  padding-left: 1em;
  border-left: 3px solid var(--lime);
}
:deep(.tiptap img) {
  max-height: 380px;
  display: block;
  margin: 1em auto;
  max-width: 100%;
  border-radius: 8px;
}
:deep(.ProseMirror-selectednode) {
  outline: 2px solid var(--lime);
}
:deep(.tiptap a) {
  color: var(--lime);
  text-decoration: underline;
}
</style>
