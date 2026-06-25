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
        <div v-if="visualNumber == 2" class="card">
          
        </div>
      </div>
      <div class="body_footer">
        <el-button
          type="primary"
          size="large"
          @click="next"
          style="width: 300px"
          >下一步</el-button
        >
        <el-button
          type="primary"
          size="large"
          @click="back"
          style="width: 300px; margin-left: 20px"
          >上一步</el-button
        >
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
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
  background-color: aqua;
  height: 100%;
  width: 100%;
}
.body_footer {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50px;
}
</style>
