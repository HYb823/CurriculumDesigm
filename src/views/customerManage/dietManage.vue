<template>
  <div class="container">
    <!-- <div class="container_header">1111</div>
    <div class="container_body">222</div> -->
    <test />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import test from "@/views/test.vue";
</script>

<style scoped>
.container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.container_header {
  width: 100%;
  height: 100px;
  background-color: #f0f0f0;
}

.container_body {
  width: 100%;
  height: calc(100% - 100px);
  background-color: #ffffff;
}
</style>
