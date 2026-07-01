import axios from "axios";
import userStore from "@/stores/userStore"; // 确保路径正确
import router from "@/router";
import { ElMessage } from "element-plus";
const store = userStore(); // 确保路径正确
// const baseURL = "http://localhost:8081";

const instance = axios.create({
  baseURL: "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json;charset=utf-8",
  },
});

// ================= 请求拦截器 =================
instance.interceptors.request.use(
  (config) => {
    console.log(config.data);
    // 1. 从 Pinia store 中获取 token
    const token = store.token;
    if (token) {
      // 【关键点】Sa-Token 默认识别的 header 名是 satoken (全小写)
      config.headers["satoken"] = token;

      // 调试用：可以在控制台看到是否带上了 token
    } else {
      console.warn("⚠️ 警告：当前请求未携带 Token");
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// ================= 响应拦截器 =================
instance.interceptors.response.use(
  (response) => {
    // response 是 Axios 原始响应对象
    console.log("🚀 接收到响应:", response);

    if (response.status === 200) {
      // 如果后端 Sa-Token 拦截失败，通常会返回 401 或特定的 code
      // 这里可以根据实际后端返回的 code 进行判断
      if (response.data.code === 401 || response.data.code === 501) {
        // 这里的 code 需根据你的后端定义调整
        ElMessage.error(response.data.msg || "登录已过期，请重新登录");
        userStore.token = null;
        router.push("/login");
        return Promise.reject(new Error("Token失效"));
      }

      // 正常情况返回数据
      return response.data;
    }

    return Promise.reject(new Error("服务器响应异常"));
  },
  (err) => {
    // 处理网络错误或服务器报错 (如 401, 500, CORS 错误等)
    if (err.response) {
      // 服务器返回了非 2xx 的状态码
      if (err.response.status === 401) {
        ElMessage.error("登录已过期，请重新登录");
        userStore.token = null;
        router.push("/login");
      } else {
        ElMessage.error(err.response.data?.msg || "请求失败");
      }
    } else if (err.code === "ERR_NETWORK") {
      // 专门捕获 CORS 错误或断网
      console.error("网络错误或跨域被拦截:", err);
      ElMessage.error("网络连接失败或跨域(CORS)被拦截，请检查后端服务");
    } else {
      ElMessage.error(err.message || "请求异常");
    }

    return Promise.reject(err);
  },
);

export default instance;
