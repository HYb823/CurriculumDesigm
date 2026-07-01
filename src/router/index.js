import { createRouter, createWebHistory } from "vue-router";
import useUserStore from "@/stores/userStore"; // 改名，突出是函数
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "",
      redirect: "/login",
    },
    {
      path: "/login",
      name: "login",
      component: () => import("@/views/login/Login.vue"),
    },
    {
      path: "/test",
      name: "test",
      component: () => import("@/views/test.vue"),
    },
    {
      path: "/home",
      name: "home",
      component: () => import("@/views/Home.vue"),
      redirect: "/homePage",
      children: [
        {
          path: "/homePage",
          name: "首页",
          component: () => import("@/views/HomePage/homePage.vue"),
        },
        {
          path: "/user/list",
          name: "用户列表",
          component: () => import("@/views/userManage/userList.vue"),
        },
        {
          path: "/customer/bed",
          name: "床位管理",
          component: () => import("@/views/customerManage/bedManage.vue"),
        },
        {
          path: "/customer/diet",
          name: "膳食管理",
          component: () => import("@/views/customerManage/dietManage.vue"),
        },
        {
          path: "/customer/checkIn",
          name: "入住登记",
          component: () => import("@/views/customerManage/checkIn.vue"),
        },
        {
          path: "/customer/checkOut",
          name: "退住登记",
          component: () => import("@/views/customerManage/checkOut.vue"),
        },
        {
          path: "/customer/outRecord",
          name: "外出登记",
          component: () => import("@/views/customerManage/outRecord.vue"),
        },
        {
          path: "/customer/serviceUser",
          name: "设置服务对象",
          component: () => import("@/views/customerManage/serviceObject.vue"),
        },
        {
          path: "/customer/serviceFollow",
          name: "服务关注",
          component: () => import("@/views/customerManage/serviceConcern.vue"),
        },
        {
          path: "/nurse/content",
          name: "护理内容",
          component: () => import("@/views/nurseModel/nurseContent.vue"),
        },
        {
          path: "/nurse/record",
          name: "护理记录",
          component: () => import("@/views/nurseModel/nurseRecord.vue"),
        },
      ],
    },
  ],
});

router.beforeEach((to, from, next) => {
  const store = useUserStore();
  const token = store.token;
  console.log(token); // 1、去登录页：有token直接跳主页，无token正常进登录
  // 1、去登录页：有token直接跳主页，无token正常进登录
  if (to.path === "/login") {
    console.log("访问登录页"); // 1、去登录页：判断是否有token
    if (token) {
      next("/home");
    } else {
      next();
    }
  } else {
    console.log("访问其他页面"); // 2、访问其他页面：判断是否有token
    // 2、访问其他页面：判断是否有token
    if (token) {
      next(); // 有token，放行进入主页
    } else {
      next("/login"); // 无token，强制跳转登录
    }
  }
});

export default router;
