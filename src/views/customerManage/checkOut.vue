<template>
  <div class="checkout-container">
    <!-- 顶部操作栏 -->
    <div class="header-actions">
      <h2>退住记录管理</h2>
      <el-button type="primary" icon="Plus" @click="openAddDialog"
        >办理退住</el-button
      >
    </div>

    <!-- 表格区域 -->
    <el-table
      :data="tableData"
      border
      style="width: 100%; margin-top: 20px"
      v-loading="loading"
      stripe
    >
      <el-table-column prop="id" label="记录ID" width="80" align="center" />

      <!-- 客户信息列：显示姓名和电话 -->
      <el-table-column label="客户信息" min-width="200">
        <template #default="scope">
          <div v-if="scope.row.customerName" class="customer-cell">
            <div class="name">{{ scope.row.customerName }}</div>
            <div class="phone">{{ scope.row.customerPhone }}</div>
          </div>
          <span v-else class="placeholder">正在加载...</span>
        </template>
      </el-table-column>

      <el-table-column prop="checkOutDate" label="退住日期" min-width="160" />
      <el-table-column prop="reason" label="退住原因" min-width="150" />
      <el-table-column
        prop="refundAmount"
        label="退款金额"
        width="120"
        align="right"
      >
        <template #default="scope">¥{{ scope.row.refundAmount }}</template>
      </el-table-column>
    </el-table>

    <!-- 分页组件 -->
    <div class="pagination">
      <el-pagination
        background
        layout="prev, pager, next"
        :total="total"
        @current-change="handlePageChange"
      />
    </div>

    <!-- 添加/办理退住 弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      title="办理退住"
      width="500px"
      @close="resetForm"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <!-- 1. 客户ID输入与校验 -->
        <el-form-item label="客户ID" prop="customerId">
          <el-input
            v-model.number="form.customerId"
            placeholder="请输入客户ID"
            @blur="handleCheckCustomer"
          >
            <template #append>
              <el-button @click="handleCheckCustomer">查询</el-button>
            </template>
          </el-input>
        </el-form-item>

        <!-- 2. 自动回显的客户信息 (只读) -->
        <el-form-item label="客户姓名">
          <el-input
            v-model="form.customerName"
            disabled
            placeholder="自动获取"
          />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input
            v-model="form.customerPhone"
            disabled
            placeholder="自动获取"
          />
        </el-form-item>

        <!-- 3. 业务数据 -->
        <el-form-item label="退住原因" prop="reason">
          <el-input
            v-model="form.reason"
            type="textarea"
            rows="3"
            placeholder="请输入退住原因"
          />
        </el-form-item>

        <el-form-item label="退款金额" prop="refundAmount">
          <el-input-number
            v-model="form.refundAmount"
            :min="0"
            :precision="2"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            @click="handleSubmit"
            :loading="submitLoading"
            >确认办理</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage } from "element-plus";
// 引入 API
import {
  getCheckOutList,
  findCustomerById1,
  addCheckOutRecord,
  findCustomerById,
} from "@/api/bed";

// --- 状态定义 ---
const loading = ref(false);
const tableData = ref([]);
const total = ref(0); // 用于分页组件
const currentPage = ref(1);

const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref(null);

// 表单数据
const form = reactive({
  customerId: "",
  customerName: "",
  customerPhone: "",
  reason: "",
  refundAmount: 0,
});

// 表单校验规则
const rules = {
  customerId: [{ required: true, message: "请输入客户ID", trigger: "blur" }],
  reason: [{ required: true, message: "请输入退住原因", trigger: "blur" }],
};

// --- 方法实现 ---

// 1. 获取列表数据 (已根据截图修正)
const fetchList = async () => {
  loading.value = true;
  try {
    const res = await getCheckOutList({
      pageNum: currentPage.value,
      pageSize: 10,
    });

    console.log("接口返回原始数据:", res); // 调试用

    // 【关键修正】根据截图，结构是 res.code -> res.data -> { records, totalRow }
    if (res.code === 200 && res.data) {
      // 1. 赋值列表数据：取 res.data.records
      tableData.value = res.data.records || [];

      // 2. 赋值总条数：取 res.data.totalRow (MyBatis-Plus Page 默认字段)
      total.value = res.data.totalRow || 0;

      console.log(
        `加载成功: ${tableData.value.length} 条数据, 总共 ${total.value} 条`,
      );

      // 3. 补全客户信息
      enrichCustomerInfo(tableData.value);
    } else {
      ElMessage.error(res.msg || "获取列表失败");
    }
  } catch (error) {
    console.error(error);
    ElMessage.error("网络请求异常");
  } finally {
    loading.value = false;
  }
};

// 辅助函数：遍历列表，通过 ID 查名字
const enrichCustomerInfo = async (list) => {
  for (let item of list) {
    // 如果还没有名字，且有 ID，则去查
    if (!item.customerName && item.customerId) {
      try {
        const res = await findCustomerById1({ id: item.customerId });
        if (res.code === 200 && res.data) {
          // 动态修改当前行的数据
          item.customerName = res.data.name;
          item.customerPhone = res.data.phone;
        }
      } catch (e) {
        console.warn(`获取客户 ${item.customerId} 信息失败`, e);
      }
    }
  }
};

// 2. 打开弹窗
const openAddDialog = () => {
  dialogVisible.value = true;
};

// 重置表单
const resetForm = () => {
  if (formRef.value) formRef.value.resetFields();
  form.customerId = "";
  form.customerName = "";
  form.customerPhone = "";
  form.reason = "";
  form.refundAmount = 0;
};

// 3. 校验客户ID
const handleCheckCustomer = async () => {
  if (!form.customerId) return;
  form.customerName = "";
  form.customerPhone = "";

  try {
    const res = await findCustomerById({ id: form.customerId });
    if (res.code === 200 && res.data) {
      form.customerName = res.data.name;
      form.customerPhone = res.data.phone;
      ElMessage.success("客户信息匹配成功");
    } else {
      ElMessage.warning(res.msg || "未找到该客户，请检查ID");
    }
  } catch (error) {
    ElMessage.error("查询客户接口异常");
  }
};

// 4. 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async (valid) => {
    if (valid) {
      if (!form.customerName) {
        ElMessage.warning("请先点击“查询”按钮确认客户信息");
        return;
      }

      submitLoading.value = true;
      try {
        const payload = {
          customerId: Number(form.customerId),
          reason: form.reason,
          refundAmount: Number(form.refundAmount),
        };

        const res = await addCheckOutRecord(payload);

        // 兼容处理：判断 res 还是 res.data
        const resultData = res.data ? res.data : res;
        if (resultData) {
          ElMessage.success("退住办理成功");
          dialogVisible.value = false;
          fetchList(); // 刷新列表
        } else {
          ElMessage.error(resultData.msg || "办理失败");
        }
      } catch (error) {
        console.error("提交出错:", error);
        ElMessage.error("网络异常或提交失败");
      } finally {
        submitLoading.value = false;
      }
    }
  });
};

// 分页切换
const handlePageChange = (page) => {
  currentPage.value = page;
  fetchList();
};

// 初始化
onMounted(() => {
  fetchList();
});
</script>

<style scoped>
.checkout-container {
  padding: 20px;
}
.header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.customer-cell {
  display: flex;
  flex-direction: column;
}
.customer-cell .name {
  font-weight: bold;
  color: #303133;
}
.customer-cell .phone {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}
.placeholder {
  color: #c0c4cc;
  font-size: 12px;
}
.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
