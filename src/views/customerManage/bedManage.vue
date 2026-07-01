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
        @click="dialogOpen(item)"
        style=""
        :class="
          item.state === 1 ? 'card1' : item.state === 2 ? 'card2' : 'card3'
        "
      >
        <template #default>
          <div class="card_header">
            <span>房间号:{{ item.roomNumber }}</span>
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
        background
        layout="prev, pager, next"
        :total="total"
        :page-size="pageSize"
        :current-page="currentPage"
        @current-change="handlePageChange"
        size="large"
      ></el-pagination>
    </div>
  </div>
  <el-dialog
    v-model="dialogVisible"
    title="床位信息"
    width="500px"
    center
    class="dialog"
  >
    <el-form :model="bedInformation" label-width="100px">
      <el-form-item label="房间号">
        <el-input v-model="bedInformation.roomNumber"></el-input>
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="bedInformation.state">
          <el-option label="空闲" :value="1"></el-option>
          <el-option label="已入住" :value="2"></el-option>
          <el-option label="住满" :value="0"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="房间类型">
        <el-input v-model="bedInformation.bedType"></el-input>
      </el-form-item>
      <el-form-item label="入住人数">
        <el-input v-model="bedInformation.count"></el-input>
      </el-form-item>
    </el-form>
    <el-button
      @click="onSubmit"
      type="primary"
      style="margin-left: 220px"
      size="large"
      >提交</el-button
    >
  </el-dialog>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { getBedList, getBedPage, getBedByState } from "@/api/bed"; // 假设bed是床信息接口
import bed from "@/static/svg/bed1.svg";
let searchNumber = ref("");
let searchState = ref("");
let currentPage = ref(1);
let pageSize = ref(8);

let isStateSearchMode = ref(false);

let tableData = ref([]); // 假设tableData是床信息数组

let total = ref(100); // 假设总共有100条记录
let dialogVisible = ref(false);
let bedInformation = ref({
  roomNumber: 1,
  bedType: 1,
  state: 1,
  count: 1,
}); // 假设床信息对象
let bedForm = ref(null); // 假设表单对象

const dialogOpen = (item) => {
  console.log(item);
  // 不能直接让bedInform引用item，否则会使修改bedInformation会影响item，如果未提交修改，也会更改tabledata里的内容
  bedInformation.value = { ...item };
  dialogVisible.value = true;
  // 这里可以添加弹出对话框的逻辑
};

const onSubmit = () => {
  // 这里可以添加提交逻辑
  dialogVisible.value = false;
  console.log(bedInformation.value);
};

const processData = (list) => {
  if (!list || list.length === 0) return [];
  return list.map((item) => {
    // 保持原有逻辑：根据 isOccupied 计算 state
    let newState = (item.isOccupied || 0) + 1;
    return {
      ...item,
      state: newState,
    };
  });
};

// --- 获取数据 (通用分页/床号搜索) ---
const fetchData = async () => {
  // 进入普通查询时，关闭状态搜索模式
  isStateSearchMode.value = false;

  try {
    const payload = {
      pageNumber: currentPage.value,
      pageSize: pageSize.value,
    };
    console.log("payload:", payload); // 打印请求参数
    if (searchNumber.value) {
      payload.number = searchNumber.value;
    }

    // 调用接口
    const res = await getBedPage(payload);

    // 兼容写法：优先取 list，如果没有再尝试 records
    let rawList =
      res?.list || res?.data?.list || res?.records || res?.data?.records || [];

    // 兼容写法：优先取 totalRow
    let totalCount =
      res?.totalRow ??
      res?.data?.totalRow ??
      res?.total ??
      res?.data?.total ??
      0;

    tableData.value = processData(rawList);
    total.value = Number(totalCount); // 确保是数字类型
  } catch (error) {
    console.error("获取床位数据失败:", error);
  }
};

// --- 事件处理 ---

// 翻页 (核心修改)
const handlePageChange = (val) => {
  currentPage.value = val;

  // 【核心修改】根据当前模式，决定调用哪个查询方法
  if (isStateSearchMode.value) {
    handleSearchByState(); // 如果在状态搜索模式，翻页时继续按状态查
  } else {
    fetchData(); // 否则，按普通列表查
  }
};

// 按床号搜索
const handleSearchByNumber = () => {
  searchState.value = "";
  currentPage.value = 1; // 搜索时重置为第一页
  fetchData();
};

// 按状态搜索 (已修正)
const handleSearchByState = async () => {
  if (searchState.value === "" || searchState.value === null) {
    fetchData();
    return;
  }

  try {
    // 【核心修改】进入状态搜索时，开启状态搜索模式
    isStateSearchMode.value = true;

    // 【关键修复】删除了 currentPage.value = 1;
    // 翻页时，currentPage 已经是正确的页码了，不能在这里重置！
    // 重置页码的操作应该在点击“搜索按钮”时由外部触发。

    const uiState = Number(searchState.value);

    let backendOcc = 0;
    if (uiState === 1) backendOcc = 0;
    else if (uiState === 2) backendOcc = 1;
    else if (uiState === 3) backendOcc = 2;

    const params = {
      ooc: backendOcc,
      pageNum: currentPage.value, // 这里会自动读取最新的 currentPage
      pageSize: pageSize.value,
    };

    const res = await getBedByState(params);

    // 尝试各种可能的路径获取总数
    let totalCount =
      res?.data?.total ??
      res?.total ??
      res?.data?.totalRow ??
      res?.totalRow ??
      0;

    // 获取列表数据
    let rawList =
      res?.data?.records || res?.records || res?.data?.list || res?.list || [];

    tableData.value = processData(rawList);
    total.value = Number(totalCount); // 强制转为数字

    // 【保底方案】如果后端真的没返回 total，但列表有数据，我们手动算一下
    if (total.value === 0 && rawList.length > 0) {
      console.warn("⚠️ 警告：未获取到总数，尝试使用列表长度作为总数");
      total.value = rawList.length;
    }
  } catch (error) {
    console.error("状态搜索失败:", error);
  }
};

// 初始化加载
onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.dialog {
  display: flex;

  align-items: center;
  justify-content: center;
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
  grid-template-rows: repeat(2, 1fr);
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
