<template>
  <div class="container">
    <!-- 顶部标题+操作栏 -->
    <div class="container_header">
      <h2>护理项目库管理</h2>
      <el-button type="primary" @click="openAddDialog">新增护理内容</el-button>
    </div>

    <!-- 表格主体 -->
    <div class="container_body">
      <!-- 搜索栏 -->
      <el-form inline class="search-form">
        <el-form-item label="项目名称">
          <el-input
            v-model="search.itemName"
            placeholder="请输入项目名称"
            clearable
          />
        </el-form-item>
        <el-form-item label="项目分类">
          <el-select
            v-model="search.itemType"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option label="生活照料" :value="1" />
            <el-option label="医疗护理" :value="2" />
            <el-option label="康复护理" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="search.status"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option label="启用" :value="1" />
            <el-option label="停用" :value="0" />
          </el-select>
        </el-form-item>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="resetSearch">重置</el-button>
      </el-form>

      <!-- 护理项目表格 -->
      <el-table :data="tableData" border style="width: 100%; margin: 10px 0">
        <el-table-column label="ID" prop="id" width="80" />
        <el-table-column label="护理项目名称" prop="itemName" />
        <el-table-column label="项目分类" prop="itemType">
          <template #default="scope">
            <span v-if="scope.row.itemType === 1">生活照料</span>
            <span v-if="scope.row.itemType === 2">医疗护理</span>
            <span v-if="scope.row.itemType === 3">康复护理</span>
          </template>
        </el-table-column>
        <el-table-column label="单次时长(分钟)" prop="singleDuration" />
        <el-table-column label="单次单价" prop="unitPrice" />
        <el-table-column label="排序" prop="sort" />
        <el-table-column label="状态" prop="status">
          <template #default="scope">
            <el-tag type="success" v-if="scope.row.status === 1">启用</el-tag>
            <el-tag type="danger" v-else>停用</el-tag>
          </template>
        </el-table-column>
        <!-- 操作列：编辑、删除 -->
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button
              size="small"
              type="primary"
              @click="openEditDialog(scope.row)"
              >编辑</el-button
            >
            <el-button
              size="small"
              type="danger"
              @click="handleDelete(scope.row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <div style="position: absolute; bottom: 50px; right: 750px">
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :total="total"
          background
          layout="total, prev, pager, next"
          @current-change="loadTableData"
          @size-change="loadTableData"
          size="large"
        />
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" title="护理内容表单" width="500px">
      <el-form :model="formData" label-width="100px" ref="formRef">
        <el-form-item label="项目名称" prop="itemName">
          <el-input
            v-model="formData.itemName"
            placeholder="如：定时翻身、血糖监测"
          />
        </el-form-item>
        <el-form-item label="项目分类" prop="itemType">
          <el-select v-model="formData.itemType" placeholder="请选择">
            <el-option label="生活照料" :value="1" />
            <el-option label="医疗护理" :value="2" />
            <el-option label="康复护理" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="单次时长(分钟)" prop="singleDuration">
          <el-input-number v-model="formData.singleDuration" :min="0" />
        </el-form-item>
        <el-form-item label="单次单价" prop="unitPrice">
          <el-input-number v-model="formData.unitPrice" :min="0" :step="0.01" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="formData.sort" :min="0" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
// 导入全部接口
import {
  getNursingItemPage,
  addNursingItem,
  updateNursingItem,
  delNursingItem,
} from "@/api/nurse";

// ✅ 分页参数（响应式）
const pageNum = ref(1);
const pageSize = ref(10);
const total = ref(0);
const tableData = ref([]);

// 搜索条件
const search = reactive({
  itemName: "",
  itemType: null,
  status: null,
});

// 弹窗
const dialogVisible = ref(false);
const formRef = ref(null);
// 表单：不含id、createTime、updateTime
const formData = ref({
  id: null,
  itemName: "",
  itemType: null,
  singleDuration: 0,
  unitPrice: 0,
  sort: 0,
  status: 1,
});

// ✅ 加载表格数据
const loadTableData = async () => {
  try {
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      ...search,
    };
    console.log("请求参数", params);

    const res = await getNursingItemPage(params);
    console.log("响应数据", res);
    // 后端返回结构：{code, msg, data:{dataList:[], totalCount:数字}}
    tableData.value = res.data.dataList;
    total.value = res.data.totalCount;
  } catch (error) {
    console.error("加载数据失败:", error);
    ElMessage.error("加载数据失败");
  }
};

// ✅ 查询（重置到第一页）
const handleSearch = () => {
  pageNum.value = 1;
  loadTableData();
};

// 重置搜索
const resetSearch = () => {
  search.itemName = "";
  search.itemType = null;
  search.status = null;
  pageNum.value = 1;
  loadTableData();
};

// 打开新增弹窗
const openAddDialog = () => {
  formRef.value?.clearValidate();
  formData.value = {
    id: null,
    itemName: "",
    itemType: null,
    singleDuration: 0,
    unitPrice: 0,
    sort: 0,
    status: 1,
  };
  dialogVisible.value = true;
};

// 打开编辑弹窗
const openEditDialog = (row) => {
  formRef.value?.clearValidate();
  formData.value = { ...row };
  dialogVisible.value = true;
};

// 提交表单（新增/编辑）
const submitForm = async () => {
  await formRef.value.validate();
  try {
    if (formData.value.id) {
      // 编辑接口
      await updateNursingItem(formData.value);
      ElMessage.success("编辑成功");
    } else {
      // 新增，删除id再提交
      const params = { ...formData.value };
      delete params.id;
      await addNursingItem(params);
      ElMessage.success("新增成功");
    }
    dialogVisible.value = false;
    // 刷新列表
    loadTableData();
  } catch (err) {
    ElMessage.error("操作失败");
  }
};

// 删除按钮
const handleDelete = (row) => {
  ElMessageBox.confirm("确定删除该护理项目？删除后无法恢复", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      await delNursingItem(row.id);
      ElMessage.success("删除成功");
      // 当前页只剩一条则回到上一页
      if (tableData.value.length === 1 && pageNum.value > 1) {
        pageNum.value--;
      }
      loadTableData();
    })
    .catch(() => {});
};

onMounted(() => {
  loadTableData();
});
</script>

<style scoped>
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
