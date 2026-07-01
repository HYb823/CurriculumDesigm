import request from "@/request/request";

// 1、根据周id查询本周膳食列表 GET
export const getDietList = (params) =>
  request.get("/dietDetail/list", { params });

// 2、提交整周膳食数据保存 POST
export const saveWeekDiet = (data) =>
  request.post("/dietDetail/saveWeek", data);

export const getWeekInfo = (params) => {
  return request.get("/week/get", { params });
};

export const updateDietFood = (formData) => {
  return request.post("/dietDetail/updateFood", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const createWeek = (data) => {
  return request.post("/week/create", data);
};
