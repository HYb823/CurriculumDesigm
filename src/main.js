import { createApp } from "vue";
import { createPinia } from "pinia";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import { createPersistedState } from "pinia-plugin-persistedstate";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import App from "./App.vue";
import router from "./router";

import dayjs from "dayjs";
// 关键：导入周相关插件
import isoWeek from "dayjs/plugin/isoWeek";
import weekOfYear from "dayjs/plugin/weekOfYear";

// 注册插件
dayjs.extend(isoWeek);
dayjs.extend(weekOfYear);

const app = createApp(App);
const pinia = createPinia();
app.config.globalProperties.$dayjs = dayjs;

// 4.x标准用法
pinia.use(createPersistedState());

app.use(pinia);
app.use(router);
app.use(ElementPlus, { dayjs });
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

app.mount("#app");
