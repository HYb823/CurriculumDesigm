<template>
  <div class="container">
    <div class="header">膳食管理</div>
    <div class="diet-wrap">
      <div class="diet-header">
        <h2 class="diet-title">东软颐养中心 - 一周膳食日历</h2>
        <div class="diet-operate">
          <el-date-picker
            v-model="currentWeekRaw"
            placeholder="选择周"
            @change="onWeekChange"
          />
          <el-button
            size="large"
            @click="create"
            type="primary"
            v-if="isExit == false"
            >创建周</el-button
          >
        </div>
      </div>

      <div class="scroll-container">
        <div class="week-header">
          <div class="week-label" v-for="item in weekNameList" :key="item">
            {{ item }}
          </div>
        </div>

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

      <el-dialog v-model="editDialog.show" title="编辑餐食" width="520">
        <el-form label-width="90px">
          <el-form-item label="餐食名称">
            <el-input
              v-model="editForm.name"
              placeholder="输入菜品搭配"
            ></el-input>
          </el-form-item>
          <el-form-item label="菜品图片">
            <!-- 修复1：fileList绑定预览列表，打开弹窗回填原图 -->
            <el-upload
              list-type="picture-card"
              :auto-upload="false"
              :on-change="handleFileChange"
              :on-remove="handleRemoveFile"
              accept=".jpg,.jpeg,.png,.gif,.webp"
              :limit="1"
              :file-list="uploadFileList"
              :on-exceed="handleExceed"
            >
              <template #default v-if="uploadFileList.length < 1">
                <i class="el-icon-plus"></i>
              </template>
            </el-upload>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="cancelEdit">取消</el-button>
          <el-button type="success" @click="confirmEdit">确定保存</el-button>
        </template>
      </el-dialog>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);

import {
  getWeekInfo,
  getDietList,
  saveWeekDiet,
  updateDietFood,
  createWeek,
} from "@/api/diet";
let isExit = ref(true);
const weekNameList = ref([
  "周一",
  "周二",
  "周三",
  "周四",
  "周五",
  "周六",
  "周日",
]);
const currentWeekRaw = ref(null);
const targetWeekKey = ref("");
const showWeekText = ref("");
const weekId = ref(null);

const editDialog = ref({
  show: false,
  dayIndex: 0,
  mealIndex: 0,
  detailId: null,
});
const editForm = ref({
  name: "",
  imgUrl: "",
});
let uploadFile = null;
// 修复2：上传预览列表，用来回显原有图片
const uploadFileList = ref([]);
const weekDietData = ref([]);

const fetchWeekDiet = async () => {
  if (!weekId.value) return;
  const res = await getDietList({ weekId: weekId.value });
  if (res.code === 200) {
    const rawList = res.data;
    const formatArr = [
      { mealList: [] },
      { mealList: [] },
      { mealList: [] },
      { mealList: [] },
      { mealList: [] },
      { mealList: [] },
      { mealList: [] },
    ];
    rawList.forEach((item) => {
      const dayIdx = item.dayType - 1;
      formatArr[dayIdx].mealList.push({
        id: item.id,
        type:
          item.mealType === 1 ? "早餐" : item.mealType === 2 ? "午餐" : "晚餐",
        name: item.foodText,
        imgUrl: item.foodImg || "https://picsum.photos/id/13/400/240",
      });
    });
    weekDietData.value = formatArr;
    console.log("weekDietData: ", weekDietData.value);
  } else {
    ElMessage.error("加载膳食数据失败");
  }
};

const onWeekChange = (rawDate) => {
  if (!rawDate) {
    targetWeekKey.value = "";
    showWeekText.value = "";
    weekId.value = null;
    weekDietData.value = [];
    return;
  }
  const d = dayjs(rawDate);
  const year = d.year();
  const weekNum = d.isoWeek();
  const weekStr = String(weekNum).padStart(2, "0");
  showWeekText.value = `${year}第${weekStr}周`;
  targetWeekKey.value = `${year}-W${weekStr}`;

  getWeekInfo({ weekKey: targetWeekKey.value }).then((weekRes) => {
    if (weekRes.code !== 200 || !weekRes.data) {
      ElMessage.warning("该周数据不存在，请先创建周");
      weekId.value = null;
      weekDietData.value = [];
      isExit.value = false;
      return;
    }
    isExit.value = true;
    weekId.value = weekRes.data.id;
    fetchWeekDiet();
  });
};

const handleExceed = () => {
  ElMessage.warning("仅允许上传一张菜品图片");
};

const create = async () => {
  console.log("create week", targetWeekKey.value);
  let param = {
    weekKey: targetWeekKey.value,
  };
  const res = await createWeek(param);
  if (res.code === 200) {
    ElMessage.success("创建周成功");
    isExit.value = true;
    targetWeekKey.value = res.data.weekKey;
    showWeekText.value = res.data.weekText;
    weekId.value = res.data.id;
    fetchWeekDiet();
  } else {
    ElMessage.error("创建周失败");
  }
};

// 修复3：打开弹窗时，把原有图片塞入fileList实现预览
const openEditDialog = (dayIdx, mealIdx) => {
  const target = weekDietData.value[dayIdx].mealList[mealIdx];
  editDialog.value.show = true;
  editDialog.value.dayIndex = dayIdx;
  editDialog.value.mealIndex = mealIdx;
  editDialog.value.detailId = target.id;
  editForm.value.name = target.name;
  editForm.value.imgUrl = target.imgUrl;
  uploadFile = null;

  // 回填原图到上传预览列表
  uploadFileList.value = [];
  if (target.imgUrl) {
    uploadFileList.value = [
      {
        url: target.imgUrl,
        name: "原图",
      },
    ];
  }
};

const handleFileChange = (file) => {
  uploadFile = file.raw;
};
const handleRemoveFile = () => {
  uploadFile = null;
  uploadFileList.value = [];
  editForm.value.imgUrl = "";
};

const cancelEdit = () => {
  editDialog.value.show = false;
  editForm.value.name = "";
  editForm.value.imgUrl = "";
  uploadFile = null;
  uploadFileList.value = [];
};

const confirmEdit = async () => {
  const id = editDialog.value.detailId;
  const foodText = editForm.value.name;
  if (!foodText) {
    ElMessage.warning("请填写餐食名称");
    return;
  }

  if (uploadFile) {
    const allowMime = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
    ];
    const isImg = allowMime.includes(uploadFile.type);
    const max10M = 10 * 1024 * 1024;
    const sizeOk = uploadFile.size <= max10M;

    if (!isImg) {
      ElMessage.error("仅支持 jpg/png/gif/webp 图片格式");
      return;
    }
    if (!sizeOk) {
      ElMessage.error("图片大小不能超过10MB");
      return;
    }
  }

  const formData = new FormData();
  formData.append("id", id);
  formData.append("foodText", foodText);
  if (uploadFile) {
    formData.append("foodImg", uploadFile);
  }

  try {
    const res = await updateDietFood(formData);
    if (res.code === 200) {
      ElMessage.success("餐食更新成功");
      const dIdx = editDialog.value.dayIndex;
      const mIdx = editDialog.value.mealIndex;
      weekDietData.value[dIdx].mealList[mIdx].name = foodText;
      // 修复4：立即替换页面图片地址，不用刷新
      if (res.data) {
        weekDietData.value[dIdx].mealList[mIdx].imgUrl = res.data;
      }
      cancelEdit();
      fetchWeekDiet();
    } else {
      ElMessage.error(res.msg || "更新失败");
    }
  } catch (err) {
    ElMessage.error("更新请求失败，请检查后端服务");
    console.error(err);
  }
};

onMounted(() => {
  const now = dayjs();
  currentWeekRaw.value = now.toDate();
  onWeekChange(now.toDate());
});
</script>

<style scoped>
.container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.header {
  width: 100%;
  padding: 20px;
  height: 100px;
  border-bottom: 1px solid #ccc;
  box-sizing: border-box;
  background-color: #fbfdd7;
  display: flex;
  align-items: center;
  font-size: 30px;
  font-weight: 500;
}
.diet-wrap {
  width: 100%;
  flex: 1;
  padding: 16px;
  box-sizing: border-box;
  background-color: #fbfdd7;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;
}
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
}
.diet-title {
  font-size: 22px;
  margin: 0;
  color: #559753;
}
.diet-operate {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}
.scroll-container {
  width: 100%;
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-bottom: 6px;
}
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
}
.meal-type {
  margin: 0 0 8px;
  font-size: 16px;
  color: #739041;
}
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
