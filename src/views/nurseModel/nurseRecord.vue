<template>
  <div class="container">
    <!-- 顶部标题+操作栏 完全对齐你的模板结构 -->
    <div class="container_header">
      <h2>护理记录管理</h2>
      <el-button type="primary" @click="openAddDialog">新增护理记录</el-button>
    </div>

    <!-- 表格主体 -->
    <div class="container_body">
      <!-- 搜索栏 行内表单 -->
      <el-form inline class="search-form">
        <el-form-item label="老人姓名">
          <el-input
            v-model="search.elderName"
            placeholder="请输入老人姓名"
            clearable
          />
        </el-form-item>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="resetSearch">重置</el-button>
      </el-form>

      <!-- 护理记录表格 -->
      <el-table :data="tableData" border style="width: 100%; margin: 10px 0">
        <el-table-column label="ID" prop="id" width="80" />
        <el-table-column label="老人姓名" prop="customerName" />
        <el-table-column label="护理项目" prop="itemName" />
        <el-table-column label="护士姓名" prop="nurseName" />
        <el-table-column label="护理结果" prop="execResult">
          <template #default="scope">
            <el-tag type="success" v-if="scope.row.execResult === 1"
              >正常</el-tag
            >
            <el-tag type="danger" v-else>异常</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="异常描述" prop="abnormalDesc" />
        <el-table-column label="护理时间" prop="createTime" />
        <!-- 操作列：仅保留查看，无编辑删除 -->
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button
              size="small"
              type="primary"
              @click="openViewDialog(scope.row)"
              >查看</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 位置样式和你模板统一 -->
      <div style="position: absolute; bottom: 50px; right: 800px">
        <el-pagination
          :current-page="pageNum"
          :page-size="pageSize"
          :total="total"
          background
          layout="total, prev, pager, next"
          @current-change="loadTableData"
          @size-change="loadTableData"
          size="large"
        />
      </div>
    </div>

    <!-- 新增弹窗 -->
    <el-dialog v-model="dialogVisible" title="新增护理记录" width="550px">
      <el-form :model="formData" label-width="100px" ref="formRef">
        <el-form-item label="老人姓名" prop="elderId">
          <el-select
            v-model="formData.elderId"
            filterable
            remote
            :remote-method="remoteSearchCustomer"
            placeholder="输入姓名模糊搜索老人"
            style="width: 100%"
          >
            <el-option
              v-for="cust in customerList"
              :key="cust.id"
              :label="cust.name"
              :value="cust.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="护理项目" prop="itemId">
          <el-select
            v-model="formData.itemId"
            filterable
            placeholder="选择护理项目（可输入模糊搜索）"
            style="width: 100%"
          >
            <el-option
              v-for="item in itemList"
              :key="item.id"
              :label="item.itemName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="护士姓名" prop="nurseId">
          <el-select
            v-model="formData.nurseId"
            placeholder="选择护士"
            style="width: 100%"
          >
            <el-option
              v-for="n in nurseList"
              :key="n.id"
              :label="n.nurseName"
              :value="n.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="异常描述" prop="abnormalDesc">
          <el-input
            v-model="formData.abnormalDesc"
            type="textarea"
            :rows="3"
            placeholder="无异常可留空"
          />
        </el-form-item>
        <el-form-item label="护理结果" prop="execResult">
          <el-radio-group v-model="formData.execResult">
            <el-radio :value="1">正常</el-radio>
            <el-radio :value="0">异常</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="护理时间" prop="createTime">
          <el-date-picker
            v-model="formData.createTime"
            type="datetime"
            placeholder="选择护理时间"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗（只读） -->
    <el-dialog v-model="viewDialogVisible" title="护理记录详情" width="550px">
      <el-form :model="viewData" label-width="100px" disabled>
        <el-form-item label="老人姓名">
          <el-input v-model="viewData.customerName" />
        </el-form-item>
        <el-form-item label="护理项目">
          <el-input v-model="viewData.itemName" />
        </el-form-item>
        <el-form-item label="护士姓名">
          <el-input v-model="viewData.nurseName" />
        </el-form-item>
        <el-form-item label="护理结果">
          <el-tag :type="viewData.execResult === 1 ? 'success' : 'danger'">
            {{ viewData.execResult === 1 ? "正常" : "异常" }}
          </el-tag>
        </el-form-item>
        <el-form-item label="异常描述">
          <el-input v-model="viewData.abnormalDesc" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="护理时间">
          <el-input v-model="viewData.createTime" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from "vue";
import { ElMessage } from "element-plus";
// 导入接口
import {
  getNurseAll,
  getNursingItemAll,
  getNursingRecordPage,
  addNursingRecord,
  searchCustomerByName,
} from "@/api/nurse";

// 分页参数 和模板完全统一
const pageNum = ref(1);
const pageSize = ref(10);
const total = ref(0);
const tableData = ref([]);

// 搜索条件
const search = reactive({
  elderName: "",
});

// 新增弹窗
const dialogVisible = ref(false);
const formRef = ref(null);
// 新增表单
const formData = ref({
  elderId: null,
  itemId: null,
  nurseId: null,
  abnormalDesc: "",
  execResult: null,
  createTime: "",
});

// 查看弹窗
const viewDialogVisible = ref(false);
const viewData = ref({});

// 下拉数据源
const nurseList = ref([]);
const itemList = ref([]);
const customerList = ref([]);

// 加载表格数据
const loadTableData = async () => {
  try {
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      ...search,
    };
    const res = await getNursingRecordPage(params);
    tableData.value = res.data;
    total.value = res.total;
  } catch (error) {
    ElMessage.error("加载数据失败");
  }
};

// 查询
const handleSearch = () => {
  pageNum.value = 1;
  loadTableData();
};

// 重置搜索
const resetSearch = () => {
  search.elderName = "";
  pageNum.value = 1;
  loadTableData();
};

// 打开新增弹窗
const openAddDialog = () => {
  formRef.value?.clearValidate();
  formData.value = {
    elderId: null,
    itemId: null,
    nurseId: null,
    abnormalDesc: "",
    execResult: null,
    createTime: "",
  };
  customerList.value = [];
  dialogVisible.value = true;
};

// 打开查看弹窗
const openViewDialog = (row) => {
  viewData.value = { ...row };
  viewDialogVisible.value = true;
};

// 远程模糊搜索老人
const remoteSearchCustomer = async (name) => {
  if (!name) return;
  const res = await searchCustomerByName(name);
  customerList.value = res.data;
};

// 提交新增
const submitForm = async () => {
  await formRef.value.validate();
  try {
    await addNursingRecord(formData.value);
    ElMessage.success("新增成功");
    dialogVisible.value = false;
    loadTableData();
  } catch (err) {
    ElMessage.error("新增失败");
  }
};

const getNurse = async () => {
  try {
    const res = await getNurseAll();
    nurseList.value = res;
  } catch (error) {
    ElMessage.error("加载护士下拉失败");
  }
};

const getItem = async () => {
  try {
    const res = await getNursingItemAll();
    itemList.value = res;
  } catch (error) {
    ElMessage.error("加载护理项目下拉失败");
  }
};

// 页面初始化加载下拉+表格
onMounted(() => {
  getNurse();
  getItem();
  loadTableData();
});
</script>

<style scoped>
/* 完全复用你给的页面样式，无改动 */
.container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.container_header {
  width: 100%;
  height: 100px;
  background-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-sizing: border-box;
  flex-shrink: 0;
}
.container_body {
  width: 100%;
  flex: 1;
  background-color: #ffffff;
  padding: 20px;
  box-sizing: border-box;
  overflow-y: auto;
}
.search-form {
  display: flex;
  justify-content: center;
  margin-bottom: 10px;
}
</style>
