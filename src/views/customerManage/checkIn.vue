<template>
  <div class="container">
    <div class="container_header">
      <div
        style="
          font-size: 30px;
          font-weight: 500;
          left: 20px;
          top: 30px;
          position: absolute;
        "
      >
        入住登记
      </div>
    </div>
    <div class="container_body">
      <div class="body_header">
        <el-steps
          style="width: 600px"
          :space="200"
          :active="active"
          finish-status="success"
        >
          <el-step title="填写信息" />
          <el-step title="选择床位" />
          <el-step title="免责声明" />
        </el-steps>
      </div>
      <div class="body_context">
        <el-form
          v-if="visualNumber == 1"
          :model="form"
          :rules="rules"
          ref="formRef"
          size="large"
          style="width: 600px"
        >
          <el-form-item label="姓名" prop="name">
            <el-input v-model="form.name" />
          </el-form-item>
          <el-form-item label="年龄" prop="age">
            <el-input v-model="form.age" />
          </el-form-item>
          <el-form-item label="电话" prop="phone">
            <el-input v-model="form.phone" />
          </el-form-item>
          <el-form-item label="签到时间" prop="checkIn_time">
            <el-date-picker
              v-model="form.checkIn_time"
              type="datetime"
              placeholder="选择日期时间"
            />
          </el-form-item>
          <el-form-item label="签到状态" prop="checkIn_status">
            <el-select v-model="form.checkIn_status">
              <el-option label="已签到" value="已签到" />
              <el-option label="未签到" value="未签到" />
              <el-option label="签到中" value="签到中" />
            </el-select>
          </el-form-item>
        </el-form>
        <div v-if="visualNumber == 2" style="width: 100%; height: 100%">
          <div class="card">
            <el-card
              v-for="(item, index) in tableData"
              :key="index"
              style=""
              :class="
                item.state === 1
                  ? 'card1'
                  : item.state === 2
                    ? 'card2'
                    : 'card3'
              "
            >
              <template #default>
                <div class="card_header">
                  <span>床号:{{ item.id }}</span>
                </div>
                <div class="card_body">
                  <img
                    :src="bed"
                    style="height: 80%; width: 80%"
                    alt="床位图标"
                  />
                </div>
                <div class="card_footer">
                  <span>{{
                    item.state === 1
                      ? "空闲"
                      : item.state === 2
                        ? "已入住"
                        : "住满"
                  }}</span>
                </div>
              </template>
            </el-card>
          </div>
          <div class="page">
            <el-pagination
              layout="prev,pager,next"
              :total="100"
              size="large"
            ></el-pagination>
          </div>
        </div>
      </div>
      <div class="body_footer">
        <el-button
          type="primary"
          size="large"
          @click="back"
          style="width: 300px"
          >上一步</el-button
        >
        <el-button
          type="primary"
          size="large"
          @click="next"
          style="width: 300px; margin-left: 20px"
          >下一步</el-button
        >
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import bed from "@/static/svg/bed1.svg";
let visualNumber = ref(1);

const rules = ref({
  name: [
    { required: true, message: "请输入姓名", trigger: "blur" },
    { min: 2, max: 10, message: "长度在 2 到 10 个字符", trigger: "blur" },
  ],
  age: [
    { required: true, message: "请输入年龄", trigger: "blur" },
    { min: 1, max: 3, message: "长度在 1 到 3 个字符", trigger: "blur" },
  ],
  phone: [
    { required: true, message: "请输入电话", trigger: "blur" },
    { min: 11, max: 11, message: "长度在 11 个字符", trigger: "blur" },
  ],
  checkIn_time: [
    { required: true, message: "请选择签到时间", trigger: "blur" },
  ],
  checkIn_status: [
    { required: true, message: "请选择签到状态", trigger: "blur" },
  ],
  checkIn_type: [
    { required: true, message: "请选择签到类型", trigger: "blur" },
  ],
});

let active = ref(0);

let tableData = ref([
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

let form = ref({
  name: "",
  age: "",
  phone: "",
  checkIn_time: "",
  checkIn_status: "",
  checkIn_type: "",
});

let formRef = ref(null);

const next = () => {
  if (active.value++ > 2) {
    active.value = 0;
    visualNumber.value = 0;
  }
  visualNumber.value++;
};
const back = () => {
  if (active.value == 0) {
    return;
  }
  active.value--;
  visualNumber.value--;
};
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
  position: relative;
  border-bottom: 1px solid #ccc;
}

.container_body {
  width: 100%;
  height: calc(100% - 100px);
  display: flex;
  flex-direction: column;
}

.body_header {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 80px;
}
.body_context {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 20px;
  overflow-y: auto;
  /* 水平防止溢出 */
  overflow-x: hidden;
}

.card {
  height: 90%;
  width: 100%;
  display: grid;
  grid-template-rows: auto auto;
  /* 4列：四列宽度均分 */
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.page {
  height: 10%;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.body_footer {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50px;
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
