<template>
  <div class="container">
    <!-- 头部操作区 -->
    <div class="container_header">
      <div class="search-group">
        <el-input
          v-model="searchPhone"
          placeholder="请输入手机号查询"
          style="width: 260px; height: 40px"
        ></el-input>
        <el-button
          type="primary"
          @click="reasearchUser"
          size="large"
          style="font-size: 18px; margin-left: 10px"
          >查询</el-button
        >
      </div>
      <div class="add-btn-group">
        <!-- 修复：按钮标签不拆分换行闭合 -->
        <el-button
          type="primary"
          size="large"
          style="font-size: 18px"
          @click="handleEdit('add')"
          >添加用户</el-button
        >
      </div>
    </div>

    <!-- 表格自适应剩余高度 -->
    <div class="container_body">
      <el-table
        :data="tableData"
        style="width: 100%; font-size: 16px; font-weight: 400"
        :row-style="{ height: '60px' }"
        height="100%"
        border
      >
        <el-table-column prop="id" label="ID" width="180"></el-table-column>
        <el-table-column
          prop="phone"
          label="手机号"
          width="180"
        ></el-table-column>
        <el-table-column prop="realName" label="真实姓名"></el-table-column>
        <el-table-column prop="age" label="年龄"></el-table-column>
        <el-table-column prop="gender" label="性别">
          <template #default="{ row }">
            {{ row.gender === 1 ? "男" : "女" }}
          </template>
        </el-table-column>
        <el-table-column prop="role_type" label="角色类型">
          <template #default="{ row }">
            {{ row.roleType === 0 ? "管理员" : "普通用户" }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间"></el-table-column>
        <el-table-column prop="is_deleted" label="是否删除">
          <template #default="{ row }">
            {{ row.is_deleted === 0 ? "否" : "是" }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button
              type="danger"
              size="small"
              @click="
                deleteDialogValue = true;
                deleteId = row.id;
              "
              style="margin-left: 6px"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 删除弹窗 -->
    <el-dialog v-model="deleteDialogValue" :title="dialogTitle" width="500px">
      是否确认删除此用户?
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deleteDialogValue = false">取 消</el-button>
          <el-button type="primary" @click="handleDelete">确 定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 新增/编辑弹窗（报错124行所在表单区域，已修复标签格式） -->
    <el-dialog v-model="dialogValue" :title="dialogTitle" width="500px">
      <el-form
        :model="dialogForm"
        label-width="120px"
        :rules="submitRules"
        :validate-on-rule-change="false"
        ref="dialogFormRef"
      >
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="dialogForm.phone"></el-input>
        </el-form-item>
        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="dialogForm.realName"></el-input>
        </el-form-item>
        <el-form-item label="年龄" prop="age">
          <el-input v-model="dialogForm.age"></el-input>
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group
            v-model="dialogForm.gender"
            :disabled="dialogTitle === '编辑用户'"
          >
            <el-radio :value="1" label="男"></el-radio>
            <el-radio :value="2" label="女"></el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="角色类型">
          <el-radio-group
            v-model="dialogForm.role_type"
            :disabled="dialogTitle === '编辑用户'"
          >
            <el-radio :value="0" label="管理员"></el-radio>
            <el-radio :value="1" label="普通用户"></el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="是否删除">
          <el-radio-group v-model="dialogForm.is_deleted" disabled>
            <el-radio :value="0" label="否"></el-radio>
            <el-radio :value="1" label="是"></el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="dialogForm.createTime"
            disabled
            type="datetime"
            placeholder="选择日期时间"
            style="width: 100%"
          ></el-date-picker>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleDialogClose">取 消</el-button>
          <!-- 重点修复：原代码闭合标签换行拆分，编译器报Unexpected token -->
          <el-button type="primary" @click="handleDialogConfirm"
            >确 定</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { getUserList, getUserByphone, deleteUser } from "@/api/user";

const searchPhone = ref("");
const tableData = ref([]);
let dialogFormRef = ref(null);
let dialogForm = ref({});
let dialogValue = ref(false);
let dialogTitle = ref("");
let deleteDialogValue = ref(false);
let deleteId = ref(null);

const submitRules = ref({
  phone: [
    { required: true, message: "请输入手机号", trigger: "blur" },
    { pattern: /^[0-9]{11}$/, message: "请输入正确的手机号", trigger: "blur" },
  ],
  real_name: [{ required: true, message: "请输入真实姓名", trigger: "blur" }],
  age: [
    { required: true, message: "请输入年龄", trigger: "blur" },
    { pattern: /^[0-9]+$/, message: "请输入正确的年龄", trigger: "blur" },
  ],
});

const getData = async () => {
  const res = await getUserList();
  if (res.code == 200) {
    console.log("获取", res.data);
    tableData.value = res.data;
  } else {
    ElMessage.error(res.msg);
  }
};

const getReserchData = async () => {
  let params = {
    phone: searchPhone.value,
  };
  const res = await getUserByphone(params);
  if (res.code == 200) {
    console.log("查询", res.data);
    tableData.value = res.data;
    ElMessage.success("查询成功");
  } else {
    ElMessage.error(res.msg);
  }
};

const handleEdit = (operation, row) => {
  dialogFormRef.value?.clearValidate();
  if (operation === "add") {
    dialogTitle.value = "添加用户";
    // 新增完整初始化所有字段，不漏属性
    dialogForm.value = {
      phone: "",
      realName: "",
      age: "",
      gender: 1,
      role_type: 1,
      create_time: "",
      is_deleted: 0,
    };
  } else if (operation === "edit") {
    dialogTitle.value = "编辑用户";
    // 修复2：浅拷贝row，不直接引用原表格行对象，防止污染原数据
    dialogForm.value = { ...row };
  }
  dialogValue.value = true;
};

const reasearchUser = () => {
  console.log("查询", searchPhone.value);
  if (searchPhone.value === "") {
    ElMessage.warning("请输入手机号查询");
    return;
  }
  getReserchData();
};

const handleDialogClose = () => {
  dialogValue.value = false;
  // 修复3：关闭弹窗后再清空表单，不要立即设null，或重置为空对象
  dialogForm.value = {
    phone: "",
    realName: "",
    age: "",
    gender: 1,
    role_type: 1,
    create_time: "",
    is_deleted: 0,
  };
};

const handleDialogConfirm = async () => {
  const valid = await dialogFormRef.value?.validate();
  if (!valid) {
    return;
  }
  if (dialogTitle.value === "添加用户") {
    // 新增逻辑
    console.log("添加", dialogForm.value);
  } else if (dialogTitle.value === "编辑用户") {
    // 编辑逻辑
    console.log("编辑1", dialogForm.value);
  }
  dialogTitle.value = "";
  dialogValue.value = false;
  getData();
};

const handleDelete = async () => {
  let params = {
    id: deleteId.value,
  };
  const res = await deleteUser(params);
  console.log("删除", res);
  if (res) {
    console.log("删除", res.data);
    ElMessage.success("删除成功");
  } else {
    ElMessage.error(res.msg);
  }
  deleteDialogValue.value = false;
  getData();
};

onMounted(() => {
  getData();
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
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 60px;
  flex-shrink: 0;
}
.container_body {
  flex: 1;
  overflow: hidden;
  padding: 8px;
}
</style>
