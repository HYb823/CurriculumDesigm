<template>
  <div class="div1">
    <div class="div2">
      <Side></Side>
    </div>
    <div class="div3">
      <div class="div4">
        <Nav />
      </div>
      <div class="div5">
        <div class="div6">
          <router-view></router-view>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import "@/css/style.css";
import Nav from "@/views/layout/Nav.vue";
import Side from "@/views/layout/Side.vue";
import router from "@/router/index.js";
</script>

<style scoped>
.div1 {
  height: 100vh;
  width: 100vw;
  display: flex;
}
.div2 {
  height: 100%;
  width: 15%;
}
.div3 {
  height: 100%;
  width: 85%;
  background-color: rgb(245, 245, 245);
}
.div4 {
  height: 12%;
  width: 100%;
}

.div5 {
  box-sizing: border-box;
  weight: 100%;
  height: 88%;
  padding: 20px;
}

.div6 {
  background-color: rgb(255, 255, 255);
  width: 100%;
  height: 100%;
}
</style>
<!-- .div1 {
  background-color: aquamarine;
  width: 200px;
  height: 200px;
  padding: 20px;
  box-sizing: border-box;
  /* rem是2倍html的font-size */
  font-size: 2rem;
} -->
