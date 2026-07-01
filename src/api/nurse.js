import request from "@/request/request";

// ✅ 分页查询护理项目 - 改为 POST
export const getNursingItemPage = (data) =>
  request.post("/nursingitem/page", data);

// 新增护理项目 POST
export const addNursingItem = (data) => request.post("/nursingitem/add", data);

// 修改护理项目 POST
export const updateNursingItem = (data) =>
  request.post("/nursingitem/update", data);

// 删除护理项目 - 改为 DELETE（推荐）
export const delNursingItem = (id) => request.delete(`/nursingitem/${id}`);

// 或者如果后端坚持用 POST + @RequestBody
// export const delNursingItem = (id) => request.post("/nursingitem/delete", { id });

// 获取全部护士
export function getNurseAll() {
  return request({
    url: "/nurse/list",
    method: "get",
  });
}

// 获取全部护理项目
export function getNursingItemAll() {
  return request({
    url: "/nursingitem/list",
    method: "get",
  });
}

// 护理记录分页查询
export function getNursingRecordPage(data) {
  return request({
    url: "/nursingRecord/page",
    method: "post",
    data,
  });
}

// 新增护理记录
export function addNursingRecord(data) {
  return request({
    url: "/nursingRecord/add",
    method: "post",
    data,
  });
}

export function searchCustomerByName(name) {
  return request({
    url: "/customer/search",
    method: "get",
    params: { name },
  });
}
