<template>
  <div class="container">
    <div class="container_header">1111</div>
    <div class="container_body">
      <el-card
        v-for="(item, index) in tableData"
        :key="index"
        style="
          width: 100%;
          box-sizing: border-box;
          padding: 20px;
          border-radius: 5px;
        "
        :class="
          item.state === 1 ? 'card1' : item.state === 2 ? 'card2' : 'card3'
        "
      >
        <template #default>
          <div class="card_header">
            <span>床号:{{ item.id }}</span>
          </div>
          <div class="card_body">
            <img :src="bed" style="" alt="床位图标" />
          </div>
          <div class="card_footer">
            <span>{{
              item.state === 1 ? "空闲" : item.state === 2 ? "已入住" : "住满"
            }}</span>
          </div>
        </template>
      </el-card>
    </div>
    <div class="container_footer">333</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import bed from "@/static/svg/bed1.svg";

const tableData = ref([
  {
    id: 1,
    state: 1,
  },
  {
    id: 2,
    state: 2,
  },
  {
    id: 3,
    state: 0,
  },
  {
    id: 4,
    state: 1,
  },
  {
    id: 5,
    state: 1,
  },
  {
    id: 6,
    state: 2,
  },
  {
    id: 7,
    state: 0,
  },
  {
    id: 8,
    state: 1,
  },
]);

onMounted(() => {
  // 这里可以添加一些初始化逻辑
});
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
  background-color: #fefefe;
  border-bottom: 1px solid #ccc;
}

.container_body {
  width: 100%;
  height: calc(100% - 200px);
  background-color: #ffffff;
  box-sizing: border-box;
  padding: 20px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: auto auto;
  gap: 20px;
}
.container_footer {
  width: 100%;
  height: 100px;
  background-color: #824c4c;
}
.card1 {
  background-color: #2ed372;
}
.card2 {
  background-color: #e45040;
}
.card3 {
  background-color: rgb(255, 255, 255);
}
.card_header {
  font-size: 25px;
  font-weight: bold;
  height: 20%;
  color: white;
  font-weight: bold;
}
.card_body {
  font-size: 14px;
  height: 60%;
  display: flex;
  justify-content: center;
  align-items: center;
  img {
    width: 150px;
    height: 150px;
  }
}
.card_footer {
  font-size: 30px;
  height: 20%;
  color: white;
  font-weight: bold;
}
</style>
