<template>
  <div class="login-container">
    <!-- 背景装饰 -->
    <div class="bg-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
      <div class="circle circle-4"></div>
    </div>

    <div class="login-box">
      <!-- 左侧品牌区域 - 更大更突出 -->
      <div class="left-brand">
        <div class="brand-content">
          <div class="brand-icon">🏥</div>
          <h1 class="brand-title">东软颐养中心</h1>
          <p class="brand-subtitle">以爱为名 · 用心陪伴</p>
          <div class="brand-divider"></div>
          <p class="brand-desc">
            专注智慧养老护理服务<br />让每一位长者感受家的温暖
          </p>
          <div class="brand-stats">
            <div class="stat-item">
              <span class="stat-number">128</span>
              <span class="stat-label">在住长者</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">98%</span>
              <span class="stat-label">满意度</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">10+</span>
              <span class="stat-label">服务项目</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧登录表单 -->
      <div class="right-form">
        <div class="form-header">
          <h3>{{ isLogin ? "欢迎回来" : "加入我们" }}</h3>
          <p>{{ isLogin ? "登录您的账户继续使用" : "注册成为颐养中心会员" }}</p>
        </div>

        <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="isLogin ? loginRules : registerRules"
          :validate-on-rule-change="false"
          class="login-form"
        >
          <el-form-item prop="phone">
            <el-input
              v-model="loginForm.phone"
              :placeholder="isLogin ? '请输入手机号' : '请输入手机号'"
              prefix-icon="User"
              clearable
              size="large"
              class="custom-input"
            />
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              :placeholder="isLogin ? '请输入密码' : '请设置密码'"
              prefix-icon="Lock"
              show-password
              size="large"
              class="custom-input"
            />
          </el-form-item>

          <el-form-item prop="confirmPwd" v-if="!isLogin">
            <el-input
              v-model="loginForm.confirmPwd"
              placeholder="请确认密码"
              prefix-icon="Lock"
              show-password
              size="large"
              class="custom-input"
            />
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              class="login-btn"
              @click="handleSubmit"
              :loading="loading"
            >
              {{ isLogin ? "登 录" : "注 册" }}
            </el-button>
          </el-form-item>

          <div class="form-footer">
            <span class="toggle-text" @click="toggleForm">
              {{ isLogin ? "还没有账号？" : "已有账号？" }}
              <strong>{{ isLogin ? "立即注册" : "去登录" }}</strong>
            </span>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import { Login, Register } from "@/api/user";
import userStore from "@/stores/userStore";

const router = useRouter();
const store = userStore();

const isLogin = ref(true);
const loading = ref(false);
const loginFormRef = ref(null);

const loginForm = reactive({
  phone: "",
  password: "",
  confirmPwd: "",
});

// 登录校验规则
const loginRules = {
  phone: [
    { required: true, message: "请输入手机号", trigger: "blur" },
    { pattern: /^1[3-9]\d{9}$/, message: "手机号格式不正确", trigger: "blur" },
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, message: "密码长度不能少于6位", trigger: "blur" },
  ],
};

// 注册校验规则
const registerRules = {
  phone: [
    { required: true, message: "请输入手机号", trigger: "blur" },
    {
      pattern: /^1[3-9]\d{9}$/,
      message: "请输入正确的手机号",
      trigger: "blur",
    },
  ],
  password: [
    { required: true, message: "请设置密码", trigger: "blur" },
    { min: 6, message: "密码长度至少为6位", trigger: "blur" },
  ],
  confirmPwd: [
    { required: true, message: "请再次输入密码", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (value !== loginForm.password) {
          callback(new Error("两次密码不一致"));
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
};

const toggleForm = () => {
  isLogin.value = !isLogin.value;
  loginForm.phone = "";
  loginForm.password = "";
  loginForm.confirmPwd = "";
};

const handleSubmit = async () => {
  const valid = await loginFormRef.value?.validate();
  if (!valid) return;

  loading.value = true;

  if (isLogin.value) {
    await Login(loginForm)
      .then((res) => {
        if (res.code === 200) {
          store.setToken(res.data);
          ElMessage.success({
            message: "登录成功，欢迎回来！",
            duration: 1500,
          });
          setTimeout(() => {
            router.push({ path: "/home" });
          }, 500);
        } else {
          ElMessage.error(res.message || "登录失败");
        }
      })
      .catch(() => {
        ElMessage.error("登录失败，请检查手机号和密码");
      })
      .finally(() => {
        loading.value = false;
      });
  } else {
    const registerData = {
      phone: loginForm.phone,
      password: loginForm.password,
    };
    await Register(registerData)
      .then((res) => {
        if (res.code === 200) {
          ElMessage.success({
            message: "🎉 注册成功，请登录",
            duration: 1500,
          });
          setTimeout(() => {
            isLogin.value = true;
            loginForm.password = "";
            loginForm.confirmPwd = "";
          }, 500);
        } else {
          ElMessage.error(res.message || "注册失败");
        }
      })
      .catch(() => {
        ElMessage.error("注册失败，请稍后重试");
      })
      .finally(() => {
        loading.value = false;
      });
  }
};
</script>

<style scoped>
.login-container {
  width: 100vw;
  height: 100vh;
  background: #f8f6f1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

/* ===== 背景装饰 ===== */
.bg-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.circle {
  position: absolute;
  border-radius: 50%;
}

.circle-1 {
  width: 500px;
  height: 500px;
  top: -150px;
  right: -100px;
  background: radial-gradient(
    circle,
    rgba(200, 170, 140, 0.15) 0%,
    transparent 70%
  );
}

.circle-2 {
  width: 350px;
  height: 350px;
  bottom: -100px;
  left: -80px;
  background: radial-gradient(
    circle,
    rgba(200, 170, 140, 0.1) 0%,
    transparent 70%
  );
}

.circle-3 {
  width: 150px;
  height: 150px;
  top: 20%;
  right: 15%;
  background: radial-gradient(
    circle,
    rgba(200, 170, 140, 0.08) 0%,
    transparent 70%
  );
}

.circle-4 {
  width: 100px;
  height: 100px;
  bottom: 25%;
  left: 20%;
  background: radial-gradient(
    circle,
    rgba(200, 170, 140, 0.06) 0%,
    transparent 70%
  );
}

/* ===== 登录框 ===== */
.login-box {
  width: 920px;
  height: 560px;
  background: #ffffff;
  border-radius: 32px;
  box-shadow: 0 25px 80px rgba(160, 130, 100, 0.12);
  display: flex;
  overflow: hidden;
  position: relative;
  z-index: 1;
}

/* ===== 左侧品牌 ===== */
.left-brand {
  flex: 1.2;
  background: linear-gradient(160deg, #4a6b7a 0%, #2c4a5a 50%, #1a3340 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 36px 40px;
  position: relative;
  overflow: hidden;
}

.left-brand::before {
  content: "";
  position: absolute;
  top: -200px;
  right: -200px;
  width: 400px;
  height: 400px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.04) 0%,
    transparent 70%
  );
}

.left-brand::after {
  content: "";
  position: absolute;
  bottom: -150px;
  left: -150px;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.03) 0%,
    transparent 70%
  );
}

.brand-content {
  position: relative;
  z-index: 1;
  text-align: center;
  color: #ffffff;
}

.brand-icon {
  font-size: 56px;
  margin-bottom: 16px;
  display: inline-block;
}

.brand-title {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 8px 0;
  letter-spacing: 3px;
  color: #ffffff;
}

.brand-subtitle {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.7);
  margin: 0 0 24px 0;
  letter-spacing: 6px;
  font-weight: 300;
}

.brand-divider {
  width: 50px;
  height: 2px;
  background: rgba(255, 255, 255, 0.25);
  margin: 0 auto 20px;
}

.brand-desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.8;
  margin: 0 0 32px 0;
  font-weight: 300;
}

.brand-stats {
  display: flex;
  justify-content: center;
  gap: 40px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 26px;
  font-weight: 700;
  color: #ffffff;
}

.stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin-top: 2px;
  letter-spacing: 1px;
}

/* ===== 右侧表单 ===== */
.right-form {
  flex: 1;
  padding: 48px 44px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: #ffffff;
}

.form-header {
  margin-bottom: 30px;
}

.form-header h3 {
  font-size: 26px;
  font-weight: 700;
  color: #2c3e50;
  margin: 0 0 6px 0;
}

.form-header p {
  font-size: 14px;
  color: #a8b5c0;
  margin: 0;
  font-weight: 400;
}

.login-form {
  width: 100%;
}

/* ===== 自定义输入框 ===== */
.custom-input :deep(.el-input__wrapper) {
  border-radius: 14px;
  background: #f7f8fa;
  box-shadow: none !important;
  border: 2px solid transparent;
  transition: all 0.3s;
  height: 48px;
}

.custom-input :deep(.el-input__wrapper:hover) {
  background: #f0f2f5;
}

.custom-input :deep(.el-input__wrapper.is-focus) {
  border-color: #4a6b7a;
  background: #ffffff;
  box-shadow: 0 0 0 5px rgba(74, 107, 122, 0.08) !important;
}

.custom-input :deep(.el-input__prefix) {
  color: #a8b5c0;
  font-size: 16px;
}

.custom-input :deep(.el-input__inner) {
  color: #2c3e50;
  font-weight: 500;
  font-size: 15px;
}

.custom-input :deep(.el-input__inner::placeholder) {
  color: #c5cfd8;
  font-weight: 400;
}

/* ===== 登录按钮 ===== */
.login-btn {
  width: 100%;
  height: 50px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 14px;
  background: linear-gradient(135deg, #4a6b7a 0%, #2c4a5a 100%);
  border: none;
  color: #ffffff;
  letter-spacing: 6px;
  transition: all 0.3s;
  box-shadow: 0 4px 20px rgba(74, 107, 122, 0.25);
  margin-top: 4px;
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 32px rgba(74, 107, 122, 0.35);
}

.login-btn:active {
  transform: translateY(0);
}

.login-btn :deep(.el-button__loading) {
  color: #fff;
}

/* ===== 表单底部 ===== */
.form-footer {
  text-align: center;
  margin-top: 6px;
}

.toggle-text {
  font-size: 14px;
  color: #a8b5c0;
  cursor: pointer;
  transition: all 0.3s;
  display: inline-block;
}

.toggle-text:hover {
  color: #4a6b7a;
}

.toggle-text strong {
  color: #4a6b7a;
  font-weight: 600;
  transition: color 0.3s;
}

.toggle-text strong:hover {
  color: #2c4a5a;
}

/* ===== 响应式 ===== */
@media (max-width: 960px) {
  .login-box {
    width: 92%;
    height: auto;
    min-height: 520px;
    flex-direction: column;
    border-radius: 24px;
    margin: 20px;
  }

  .left-brand {
    padding: 32px 24px 28px;
    min-height: 200px;
  }

  .brand-title {
    font-size: 26px;
  }

  .brand-stats {
    gap: 28px;
  }

  .stat-number {
    font-size: 22px;
  }

  .right-form {
    padding: 32px 28px 28px;
  }

  .form-header h3 {
    font-size: 22px;
  }
}

@media (max-width: 480px) {
  .login-box {
    border-radius: 18px;
    margin: 12px;
    min-height: 440px;
  }

  .left-brand {
    padding: 24px 16px 20px;
    min-height: 160px;
  }

  .brand-icon {
    font-size: 40px;
  }

  .brand-title {
    font-size: 20px;
    letter-spacing: 1px;
  }

  .brand-subtitle {
    font-size: 13px;
    letter-spacing: 3px;
    margin-bottom: 16px;
  }

  .brand-desc {
    font-size: 12px;
    margin-bottom: 20px;
  }

  .brand-stats {
    gap: 16px;
  }

  .stat-number {
    font-size: 18px;
  }

  .stat-label {
    font-size: 10px;
  }

  .right-form {
    padding: 20px 16px 18px;
  }

  .form-header {
    margin-bottom: 20px;
  }

  .form-header h3 {
    font-size: 18px;
  }

  .form-header p {
    font-size: 12px;
  }

  .custom-input :deep(.el-input__wrapper) {
    height: 42px;
  }

  .login-btn {
    height: 44px;
    font-size: 14px;
    letter-spacing: 4px;
  }
}
</style>
