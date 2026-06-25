<template>
  <!-- 外层自适应容器，完全适配父盒子 -->
  <div class="header">膳食管理</div>
  <div class="diet-wrap">
    <!-- 顶部标题操作栏（匹配原图米白圆角块） -->
    <div class="diet-header">
      <h2 class="diet-title">东软颐养中心 - 一周膳食日历</h2>
      <div class="diet-operate">
        <el-date-picker
          v-model="currentWeek"
          type="week"
          placeholder="选择周"
          format="yyyy第WW周"
          value-format="yyyy-WW"
          @change="onWeekChange"
        />
        <el-button type="success" size="small" @click="resetWeekAll"
          >重置整周食谱</el-button
        >
        <el-button size="small" @click="saveWeekData">保存本周食谱</el-button>
      </div>
    </div>

    <!-- 横向滚动容器，窄盒子自动滚动不溢出 -->
    <div class="scroll-container">
      <!-- 周一~周日绿色表头 -->
      <div class="week-header">
        <div class="week-label" v-for="item in weekNameList" :key="item">
          {{ item }}
        </div>
      </div>

      <!-- 7列膳食主体 -->
      <div class="diet-grid">
        <div
          class="day-column"
          v-for="(day, dayIdx) in weekDietData"
          :key="dayIdx"
        >
          <div
            class="meal-card"
            v-for="(meal, mealIdx) in day.mealList"
            :key="mealIdx"
            @click="openEditDialog(dayIdx, mealIdx)"
          >
            <h3 class="meal-type">{{ meal.type }}</h3>
            <div class="meal-img-box">
              <img :src="meal.imgUrl" alt="菜品图" />
            </div>
            <p class="meal-text">{{ meal.name }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 编辑弹窗 -->
    <el-dialog v-model="editDialog.show" title="编辑餐食" width="520">
      <el-form label-width="90px">
        <el-form-item label="餐食名称">
          <el-input
            v-model="editForm.name"
            placeholder="输入菜品搭配"
          ></el-input>
        </el-form-item>
        <el-form-item label="菜品图片">
          <el-upload
            list-type="picture-card"
            :auto-upload="false"
            :on-change="uploadPreview"
          >
            <template #default>
              <i class="el-icon-plus"></i>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialog.show = false">取消</el-button>
        <el-button type="success" @click="confirmEdit">确定保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";

const weekNameList = ref([
  "周一",
  "周二",
  "周三",
  "周四",
  "周五",
  "周六",
  "周日",
]);
const currentWeek = ref("");
const editDialog = ref({
  show: false,
  dayIndex: 0,
  mealIndex: 0,
});
const editForm = ref({
  name: "",
  imgUrl: "",
});

// 默认三餐美食图，和第一张示例美食匹配
const defaultThreeMeal = [
  {
    type: "早餐",
    name: "小米粥+包子+鸡蛋",
    imgUrl: "https://picsum.photos/id/13/400/240",
  },
  {
    type: "午餐",
    name: "两荤一素+米饭",
    imgUrl: "https://picsum.photos/id/28/400/240",
  },
  {
    type: "晚餐",
    name: "清汤面+小菜",
    imgUrl: "https://picsum.photos/id/42/400/240",
  },
];
const weekDietData = ref([]);

// 初始化整周全部相同食谱
function initAllWeekSame() {
  const tempArr = [];
  weekNameList.value.forEach(() => {
    tempArr.push({
      mealList: JSON.parse(JSON.stringify(defaultThreeMeal)),
    });
  });
  weekDietData.value = tempArr;
}

function onWeekChange() {
  ElMessage.success("已切换周期，加载对应食谱");
}
function resetWeekAll() {
  initAllWeekSame();
  ElMessage.success("已重置本周全部餐食为统一模板");
}
function openEditDialog(dayIdx, mealIdx) {
  editDialog.value.show = true;
  editDialog.value.dayIndex = dayIdx;
  editDialog.value.mealIndex = mealIdx;
  const target = weekDietData.value[dayIdx].mealList[mealIdx];
  editForm.value.name = target.name;
  editForm.value.imgUrl = target.imgUrl;
}
function uploadPreview(file) {
  editForm.value.imgUrl = URL.createObjectURL(file.raw);
}
function confirmEdit() {
  const dIdx = editDialog.value.dayIndex;
  const mIdx = editDialog.value.mealIndex;
  weekDietData.value[dIdx].mealList[mIdx].name = editForm.value.name;
  weekDietData.value[dIdx].mealList[mIdx].imgUrl = editForm.value.imgUrl;
  editDialog.value.show = false;
  ElMessage.success("餐食修改完成");
}
function saveWeekData() {
  console.log("提交后端膳食数据：", weekDietData.value);
  ElMessage.success("本周膳食数据保存成功");
}

onMounted(() => initAllWeekSame());
</script>

<style scoped>
/* 全局容器：完全自适应父盒子，盒模型修正防溢出 */
.header {
  width: 100%;
  padding: 20px;
  height: 100px;
  border-bottom: 1px solid #ccc;
  box-sizing: border-box;
  background-color: #fbfdd7;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  overflow: hidden;
  font-weight: 500;
  font-size: 30px;
  color: #333333;
  letter-spacing: 1px;
}
.diet-wrap {
  width: 100%;
  height: 100%;
  padding: 16px;
  box-sizing: border-box;
  /* 原图淡薄荷绿背景 */
  background-color: #fbfdd7;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;
}

/* 顶部标题栏：米白圆角卡片，和原图一致 */
.diet-header {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 22px;
  box-sizing: border-box;
  background: #f7fae3;
  border-radius: 12px;
  box-shadow: 0 6px 14px rgba(60, 120, 60, 0.22);
}
.diet-title {
  font-size: 22px;
  margin: 0;
  color: #559753;
  font-weight: 500;
}
.diet-operate {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

/* 横向滚动容器：宽度不足自动滚动，不会撑出父盒子 */
.scroll-container {
  width: 100%;
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-bottom: 6px;
  box-sizing: border-box;
}

/* 周一至周日表头 柔和渐变绿色 */
.week-header {
  display: grid;
  grid-template-columns: repeat(7, minmax(150px, 1fr));
  gap: 8px;
}
.week-label {
  text-align: center;
  padding: 11px 0;
  background: linear-gradient(90deg, #60a355, #4c9b3e);
  color: #fff;
  font-size: 17px;
  font-weight: 600;
  border-radius: 10px;
}

/* 7列膳食网格，最小宽度不挤压变形 */
.diet-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(150px, 1fr));
  gap: 8px;
}
.day-column {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 餐食卡片：匹配原图浅绿底色+细边框 */
.meal-card {
  width: 100%;
  box-sizing: border-box;
  background: #f7fae3;
  border: 1px solid #e1f3da;
  border-radius: 10px;
  padding: 14px 10px;
  text-align: center;
  box-shadow: 0 6px 14px rgba(60, 120, 60, 0.22);
  cursor: pointer;
  transition: 0.2s ease;
}
.meal-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(80, 150, 80, 0.12);
}
.meal-type {
  margin: 0 0 8px;
  font-size: 16px;
  color: #739041;
}
/* 美食图片高度，横向大图 */
.meal-img-box {
  width: 100%;
  height: 130px;
  border-radius: 6px;
  overflow: hidden;
  margin-bottom: 8px;
}
.meal-img-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.meal-text {
  margin: 0;
  font-size: 13px;
  color: #444;
  line-height: 1.4;
}

/* 美化横向滚动条 */
.scroll-container::-webkit-scrollbar {
  height: 6px;
}
.scroll-container::-webkit-scrollbar-thumb {
  background: #b4ddac;
  border-radius: 3px;
}
.scroll-container::-webkit-scrollbar-track {
  background: #e6f5df;
}
</style>
