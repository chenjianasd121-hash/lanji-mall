<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="icons[name]" />
  </svg>
</template>

<script setup>
defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 22 },
});
const icons = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  box: "M12 2 2.8 7v10l9.2 5 9.2-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9.1 5",
  orders: "M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21z M9 8h6 M9 12h4",
  returns: "M4 4v6h6 M4 10a8.5 8.5 0 1 1 1.4 7 M12 8v5h4",
  graph: "M3 3v18h18 M6 15l5-6 4 3 6-8",
  swap: "M3 7h17l-4-4M21 17H4l4 4",
  search: "M20.5 20.5 16 16 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0",
  user: "M16.1 7.3a4.1 4.1 0 1 1-8.2 0 4.1 4.1 0 1 1 8.2 0 M4.1 20.5c.5-4.4 3.5-6.6 7.9-6.6s7.4 2.2 7.9 6.6",
  heart: "M12 20.7 3.9 13C-1.6 7.3 5.3.1 10.8 5.1L12 6.3l1.2-1.2C18.7.1 25.6 7.3 20.1 13Z",
  bag: "M4 7.5h16l.9 12a1.5 1.5 0 0 1-1.5 1.5H4.6a1.5 1.5 0 0 1-1.5-1.5Z M8.5 9V6a3.5 3.5 0 0 1 7 0v3",
  down: "m6 9 6 6 6-6",
  left: "m14.5 5-7 7 7 7",
  right: "m9.5 5 7 7-7 7",
  arrow: "M3 12h18m-7-7 7 7-7 7",
  close: "m5 5 14 14M5 19 19 5",
  menu: "M3 6h18M3 12h18M3 18h18",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  check: "m4 12 5 5L20 6",
  shop: "M4 12v9h16v-9M3 9l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM9 21v-6h6v6",
};
</script>
