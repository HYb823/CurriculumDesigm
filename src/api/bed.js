import instance from "@/request/request";
export const getBedList = (params) => instance.get("/bed/list", { params });
export const getBedPage = (data) => instance.get("/bed/page", { params: data });

export const getBedByState = (data) => instance.post("/bed/showpage", data);

// ================= 外出记录模块 =================

/**
 * 获取外出记录列表（不分页，旧接口，建议保留兼容或移除）
 */
export const getOutingList = () => instance.get("/outingRecord/list");

/**
 * 【新增】获取外出记录列表（分页）
 * 对应 Apipost: POST /outingRecord/page
 * @param {Object} data - { pageNum: 1, pageSize: 10 }
 */
export const getOutingPage = (data) =>
  instance.post("/outingRecord/page", data);

/**
 * 新增外出记录
 */
export const addOutingRecord = (data) =>
  instance.post("/outingRecord/addOuting", data);

/**
 * 登记返回
 */
export const returnOuting = (data) =>
  instance.post("/outingRecord/returnOuting", data);

// ================= 客户模块 =================

/**
 * 根据 ID 查询客户详情（用于表单自动填充）
 */
export const findCustomerById = (data) =>
  instance.post("/customer/findbyId", data);

/**
 * 根据 ID 查询客户详情（用于列表补全信息，备用）
 */
export const findCustomerById1 = (data) =>
  instance.post("/customer/findbyId1", data);

export const findOutingByReturn = (data) =>
  instance.post("outingRecord/findByReturn", data);

export const getCheckOutList = (data) =>
  instance.post("/checkOutRecord/show", data);

export const addCheckOutRecord = (data) =>
  instance.post("/checkOutRecord/add", data);
