<template>
  <div class="container">
    <div class="container_header">
      <div
        style="
          font-weight: 500;
          font-size: 30px;
          color: #333333;
          letter-spacing: 1px;
        "
      >
        <span style="margin-left: 20px">床位管理</span>
      </div>
      <div
        style="
          display: flex;
          align-items: center;
          font-weight: 500;
          font-size: 20px;
        "
      >
        床位查询
        <div>
          <el-input
            placeholder="请输入床号"
            style="width: 200px; margin-left: 20px"
            v-model="searchNumber"
            clearable
          ></el-input>
        </div>
        <el-button
          @click="handleSearchByNumber"
          style="margin-left: 20px; font-size: 20px"
          size="large"
          type="primary"
          >搜索</el-button
        >
      </div>
      <div
        style="
          display: flex;
          align-items: center;
          font-weight: 500;
          font-size: 20px;
        "
      >
        状态查询
        <div>
          <el-select
            v-model="searchState"
            style="width: 240px; margin-left: 20px"
          >
            <el-option label="空闲" value="1"></el-option>
            <el-option label="已入住" value="2"></el-option>
            <el-option label="住满" value="0"></el-option>
          </el-select>
        </div>
        <el-button
          @click="handleSearchByState"
          style="margin-left: 20px; font-size: 20px; margin-right: 20px"
          size="large"
          type="primary"
          >搜索</el-button
        >
      </div>
    </div>
    <div class="container_body">
      <el-card
        v-for="(item, index) in tableData"
        :key="index"
        style=""
        :class="
          item.state === 1 ? 'card1' : item.state === 2 ? 'card2' : 'card3'
        "
      >
        <template #default>
          <div class="card_header">
            <span>床号:{{ item.id }}</span>
          </div>
          <div class="card_body">
            <img :src="bed" style="height: 80%; width: 80%" alt="床位图标" />
          </div>
          <div class="card_footer">
            <span>{{
              item.state === 1 ? "空闲" : item.state === 2 ? "已入住" : "住满"
            }}</span>
          </div>
        </template>
      </el-card>
    </div>
    <div class="container_footer">
      <el-pagination
        layout="prev,pager,next"
        :total="100"
        size="large"
      ></el-pagination>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import bed from "@/static/svg/bed1.svg";
let searchNumber = ref("");
let searchState = ref("");
let total = ref(100); // 假设总共有100条记录

const handleSearchByState = () => {
  // 这里可以添加搜索逻辑
};

const handleSearchByNumber = () => {
  // 这里可以添加搜索逻辑
};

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
  border-bottom: 1px solid #ccc;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.container_body {
  width: 100%;
  height: calc(100% - 200px);
  box-sizing: border-box;
  padding: 20px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: auto auto;
  gap: 20px;
  justify-items: center; /* 水平居中：单元格内卡片左右居中 */
  align-items: center;
  border-bottom: 1px solid #ccc;
}
.container_footer {
  width: 100%;
  height: 100px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.card1 {
  background-color: #2ed372;
  width: 90%;
  height: 90%;
  box-sizing: border-box;
  padding: 20px;
  border-radius: 10px;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(60, 120, 60, 0.22);
}
.card2 {
  background-color: #e45040;
  width: 90%;
  height: 90%;
  box-sizing: border-box;
  padding: 20px;
  border-radius: 10px;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(60, 120, 60, 0.22);
}
.card3 {
  box-shadow: 0 6px 14px rgba(60, 120, 60, 0.22);
  width: 90%;
  height: 90%;
  box-sizing: border-box;
  padding: 20px;
  border-radius: 10px;
  cursor: pointer;
  background-color: rgb(255, 255, 255);
}

.card1:hover,
.card2:hover,
.card3:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(80, 150, 80, 0.12);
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
