import instance from "@/request/request";

export const Login = (data) => instance.post("/sysUser/login", data); // 登录
export const Register = (data) => instance.post("/sysUser/register", data); // 注册

export const getUserList = () => instance.get("/sysUser/list"); // 注册
export const getUserByphone = (data) =>
  instance.post("/sysUser/getByphone", data); // 注册

export const deleteUser = (params) =>
  instance.post(`/sysUser/remove/${params.id}`); // 注册
