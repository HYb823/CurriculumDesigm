<template>
  <div class="outing-container">
    <!-- 顶部操作栏 -->
    <div class="header-actions">
      <h2>外出记录管理</h2>
      <div>
        <!-- 【新增】查找未返回人员按钮 -->
        <el-button
          :type="isFilterUnreturned ? 'danger' : 'primary'"
          plain
          @click="toggleFilter"
        >
          {{ isFilterUnreturned ? "查看全部记录" : "查找未返回人员" }}
        </el-button>

        <el-button type="success" @click="getList" :loading="loading"
          >刷新列表</el-button
        >
        <el-button type="primary" @click="openAddDialog">+ 新增记录</el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <el-table
      :data="tableData"
      border
      style="width: 100%; margin-bottom: 20px"
      v-loading="loading"
    >
      <el-table-column
        prop="id"
        label="ID"
        width="60"
        align="center"
      ></el-table-column>

      <!-- 客户信息 -->
      <el-table-column label="客户信息" min-width="180">
        <template #default="scope">
          <div style="font-weight: bold">
            {{ scope.row.customerName || "加载中..." }}
          </div>
          <div style="color: #888; font-size: 12px">
            {{ scope.row.customerPhone || "-" }}
          </div>
        </template>
      </el-table-column>

      <!-- 陪同人员 -->
      <el-table-column label="陪同人员" min-width="150">
        <template #default="scope">
          <div>{{ scope.row.accompanyPerson || "-" }}</div>
          <div style="color: #888; font-size: 12px">
            {{ scope.row.phone || "-" }}
          </div>
        </template>
      </el-table-column>

      <el-table-column
        prop="reason"
        label="外出原因"
        min-width="150"
        show-overflow-tooltip
      ></el-table-column>

      <el-table-column prop="outTime" label="出行时间" min-width="160">
        <template #default="scope">
          {{ scope.row.outTime ? scope.row.outTime.replace("T", " ") : "-" }}
        </template>
      </el-table-column>

      <el-table-column prop="returnTime" label="返回时间" min-width="160">
        <template #default="scope">
          <span v-if="scope.row.returnTime">{{
            scope.row.returnTime.replace("T", " ")
          }}</span>
          <span v-else style="color: #999">未返回</span>
        </template>
      </el-table-column>

      <!-- 操作列 -->
      <el-table-column label="操作" width="120" align="center" fixed="right">
        <template #default="scope">
          <el-popconfirm
            title="确定要登记为“已返回”吗？"
            confirm-button-text="确定"
            cancel-button-text="取消"
            @confirm="handleReturn(scope.row)"
          >
            <template #reference>
              <el-button
                type="warning"
                size="small"
                :disabled="!!scope.row.returnTime"
              >
                {{ scope.row.returnTime ? "已完成" : "登记返回" }}
              </el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页组件区域 -->
    <div class="pagination-container">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        :page-sizes="[5, 10, 15]"
        :current-page="currentPage"
        :page-size="pageSize"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 新增记录弹窗 (保持不变) -->
    <el-dialog v-model="dialogVisible" title="新增外出记录" width="550px">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="客户ID" prop="customerId">
          <el-input-number
            v-model="formData.customerId"
            :min="1"
            placeholder="输入ID后自动查询"
            style="width: 100%"
            @blur="fetchCustomerInfo"
          />
        </el-form-item>
        <el-form-item label="客户姓名">
          <el-input
            v-model="formData.customerName"
            disabled
            placeholder="自动带出"
          />
        </el-form-item>
        <el-form-item label="客户电话">
          <el-input
            v-model="formData.customerPhone"
            disabled
            placeholder="自动带出"
          />
        </el-form-item>
        <el-divider content-position="left">陪同人信息</el-divider>
        <el-form-item label="陪同人员" prop="accompanyPerson">
          <el-input
            v-model="formData.accompanyPerson"
            placeholder="请输入陪同人员姓名"
          />
        </el-form-item>
        <el-form-item label="陪同人电话" prop="accompanyPhone">
          <el-input
            v-model="formData.phone"
            placeholder="请输入陪同人联系电话"
          />
        </el-form-item>
        <el-form-item label="外出原因" prop="reason">
          <el-input
            v-model="formData.reason"
            type="textarea"
            placeholder="请输入外出原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="submitLoading"
            >确定提交</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
// 【修改】引入新的 API 接口
import {
  getOutingPage,
  findOutingByReturn,
  addOutingRecord,
  returnOuting,
  findCustomerById,
  findCustomerById1,
} from "@/api/bed";

const tableData = ref([]);
const loading = ref(false);
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref(null);

// 【新增】筛选状态：false表示查看全部，true表示只看未返回
const isFilterUnreturned = ref(false);

// 分页相关变量
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

const formData = reactive({
  customerId: undefined,
  customerName: "",
  customerPhone: "",
  accompanyPerson: "",
  phone: "",
  reason: "",
});

const rules = {
  customerId: [
    {
      required: true,
      message: "请输入客户ID",
      trigger: "blur",
      type: "number",
    },
  ],
  accompanyPerson: [
    { required: true, message: "请输入陪同人员", trigger: "blur" },
  ],
  phone: [{ required: true, message: "请输入陪同人电话", trigger: "blur" }],
  reason: [{ required: true, message: "请输入外出原因", trigger: "blur" }],
};

// 【新增】切换筛选状态的函数
const toggleFilter = () => {
  isFilterUnreturned.value = !isFilterUnreturned.value;
  // 切换后重置到第一页并重新获取数据
  currentPage.value = 1;
  getList();
};

// 【核心修改】获取列表 - 适配两种查询逻辑
const getList = async () => {
  loading.value = true;
  try {
    const baseParams = {
      pageNum: currentPage.value,
      pageSize: pageSize.value,
    };

    let res;

    // 根据状态决定调用哪个接口
    if (isFilterUnreturned.value) {
      // 调用查找未返回的接口 (POST请求，传 isReturn: 0)
      res = await findOutingByReturn({
        ...baseParams,
        isReturn: 0, // 假设 0 代表未返回
      });
    } else {
      // 调用普通分页接口 (通常是 GET 或 POST，视你原有 getOutingPage 定义而定)
      res = await getOutingPage(baseParams);
    }

    // 解析数据 (兼容不同的返回结构)
    let pageData = null;
    if (res.code === 200 || res.status === 200) {
      pageData = res.data;
    } else {
      pageData = res.data || res;
    }

    if (pageData) {
      // 1. 赋值列表数据
      tableData.value = pageData.records || [];

      // 2. 赋值总数
      total.value = pageData.totalRow || pageData.total || 0;

      // 3. 补全客户信息逻辑
      for (let item of tableData.value) {
        if (item.customerId && !item.customerName) {
          try {
            const detailRes = await findCustomerById1({ id: item.customerId });
            if (detailRes && detailRes.data) {
              item.customerName =
                detailRes.data.name || detailRes.data.customerName;
              item.customerPhone =
                detailRes.data.phone || detailRes.data.customerPhone;
            }
          } catch (e) {
            console.warn("查询客户详情失败", e);
          }
        }
      }
    }
  } catch (error) {
    console.error("获取失败:", error);
    ElMessage.error("加载列表失败");
  } finally {
    loading.value = false;
  }
};

// 分页事件处理
const handleSizeChange = (val) => {
  pageSize.value = val;
  currentPage.value = 1;
  getList();
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
  getList();
};

// 打开新增弹窗
const openAddDialog = () => {
  dialogVisible.value = true;
  if (formRef.value) formRef.value.resetFields();
  Object.assign(formData, {
    customerId: undefined,
    customerName: "",
    customerPhone: "",
    accompanyPerson: "",
    phone: "",
    reason: "",
  });
};

// 根据 ID 查询客户信息
const fetchCustomerInfo = async () => {
  if (!formData.customerId) return;
  try {
    const res = await findCustomerById({ id: formData.customerId });
    if (res && (res.code === 200 || res.status === 200) && res.data) {
      formData.customerName = res.data.name || res.data.customerName || "";
      formData.customerPhone = res.data.phone || res.data.customerPhone || "";
      ElMessage.success("客户信息加载成功");
    } else {
      formData.customerName = "";
      formData.customerPhone = "";
      ElMessage.warning("未找到该客户信息");
    }
  } catch (error) {
    ElMessage.error("查询客户失败");
  }
};

// 提交新增
const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true;
      try {
        const payload = {
          customerId: formData.customerId,
          accompanyPerson: formData.accompanyPerson,
          phone: formData.phone,
          reason: formData.reason,
        };
        const res = await addOutingRecord(payload);
        if (res.code === 200 || res.status === 200) {
          ElMessage.success("新增成功");
          dialogVisible.value = false;
          getList();
        } else {
          ElMessage.error(res.msg || "新增失败");
        }
      } catch (error) {
        ElMessage.error("请求出错");
      } finally {
        submitLoading.value = false;
      }
    }
  });
};

// 处理登记返回
const handleReturn = async (row) => {
  try {
    const res = await returnOuting({ id: row.id });
    if (res.code === 200 || res.status === 200) {
      ElMessage.success("登记返回成功");
      getList();
    } else {
      ElMessage.error(res.msg || "操作失败");
    }
  } catch (error) {
    ElMessage.error("请求出错");
  }
};

// 初始化加载
getList();
</script>

<style scoped>
.outing-container {
  padding: 20px;
}
.header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
