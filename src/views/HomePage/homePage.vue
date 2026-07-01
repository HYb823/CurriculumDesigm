<template>
  <div class="dashboard-charts">
    <el-row :gutter="16" class="chart-row">
      <!-- 图表1：在住长者年龄分布（柱状图） -->
      <el-col :span="12" class="chart-col">
        <div class="chart-card">
          <div class="chart-header">
            <span class="chart-title">👴 长者年龄分布</span>
            <el-tag size="small" type="info">总人数 128</el-tag>
          </div>
          <div ref="ageChart" class="chart-container"></div>
        </div>
      </el-col>

      <!-- 图表2：今日服务类型分布（饼图） -->
      <el-col :span="12" class="chart-col">
        <div class="chart-card">
          <div class="chart-header">
            <span class="chart-title">📊 服务类型分布</span>
            <el-tag size="small" type="success">今日 156 次</el-tag>
          </div>
          <div ref="serviceChart" class="chart-container"></div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="chart-row">
      <!-- 图表3：近7天入住/退住趋势（折线图） -->
      <el-col :span="12" class="chart-col">
        <div class="chart-card">
          <div class="chart-header">
            <span class="chart-title">📈 入住/退住趋势</span>
            <el-tag size="small" type="warning">近7日</el-tag>
          </div>
          <div ref="trendChart" class="chart-container"></div>
        </div>
      </el-col>

      <!-- 图表4：健康异常分类（环形图） -->
      <el-col :span="12" class="chart-col">
        <div class="chart-card">
          <div class="chart-header">
            <span class="chart-title">⚠️ 健康异常分类</span>
            <el-tag size="small" type="danger">共 3 例</el-tag>
          </div>
          <div ref="abnormalChart" class="chart-container"></div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, onUnmounted } from "vue";
import * as echarts from "echarts";

const ageChart = ref(null);
const serviceChart = ref(null);
const trendChart = ref(null);
const abnormalChart = ref(null);

let ageInstance = null;
let serviceInstance = null;
let trendInstance = null;
let abnormalInstance = null;

// ===== 1. 年龄分布柱状图 =====
const initAgeChart = () => {
  ageInstance = echarts.init(ageChart.value);
  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: function (params) {
        const p = params[0];
        return `${p.name}<br/>人数：<strong>${p.value}</strong> 人`;
      },
    },
    grid: {
      left: "10%",
      right: "5%",
      top: "10%",
      bottom: "20%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: ["60-65岁", "66-70岁", "71-75岁", "76-80岁", "80岁以上"],
      axisLine: { lineStyle: { color: "#EDE6DE" } },
      axisLabel: { color: "#8B7355", fontSize: 11 },
      axisTick: { show: false },
    },
    yAxis: {
      type: "value",
      axisLine: { show: false },
      axisLabel: { color: "#8B7355", fontSize: 11 },
      splitLine: {
        lineStyle: { color: "rgba(232, 131, 58, 0.08)", type: "dashed" },
      },
    },
    series: [
      {
        type: "bar",
        data: [
          {
            value: 12,
            itemStyle: { color: "#E8833A", borderRadius: [4, 4, 0, 0] },
          },
          {
            value: 25,
            itemStyle: { color: "#F5A462", borderRadius: [4, 4, 0, 0] },
          },
          {
            value: 38,
            itemStyle: { color: "#6BBF59", borderRadius: [4, 4, 0, 0] },
          },
          {
            value: 30,
            itemStyle: { color: "#4A90D9", borderRadius: [4, 4, 0, 0] },
          },
          {
            value: 23,
            itemStyle: { color: "#8B7355", borderRadius: [4, 4, 0, 0] },
          },
        ],
        barWidth: "45%",
        itemStyle: {
          shadowBlur: 8,
          shadowColor: "rgba(232, 131, 58, 0.15)",
        },
        label: {
          show: true,
          position: "top",
          color: "#4A3728",
          fontSize: 11,
          fontWeight: 600,
        },
      },
    ],
  };
  ageInstance.setOption(option);
  window.addEventListener("resize", () => ageInstance?.resize());
};

// ===== 2. 服务类型分布饼图 =====
const initServiceChart = () => {
  serviceInstance = echarts.init(serviceChart.value);
  const option = {
    tooltip: {
      trigger: "item",
      formatter: "{a} <br/>{b}: {c} 次 ({d}%)",
    },
    legend: {
      orient: "vertical",
      right: "5%",
      top: "center",
      itemWidth: 12,
      itemHeight: 12,
      textStyle: { color: "#4A3728", fontSize: 12 },
      formatter: function (name) {
        const dataMap = {
          生活护理: 58,
          健康监测: 42,
          康复训练: 26,
          心理关怀: 18,
          营养配餐: 12,
        };
        return `${name}  ${dataMap[name]}次`;
      },
    },
    series: [
      {
        name: "服务类型",
        type: "pie",
        radius: ["40%", "70%"],
        center: ["40%", "50%"],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 8,
          borderColor: "#fff",
          borderWidth: 2,
          shadowBlur: 10,
          shadowColor: "rgba(0,0,0,0.06)",
        },
        label: {
          show: true,
          color: "#8B7355",
          fontSize: 11,
          formatter: "{d}%",
        },
        labelLine: {
          lineStyle: { color: "#EDE6DE" },
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 20,
            shadowColor: "rgba(0,0,0,0.15)",
          },
        },
        data: [
          { value: 58, name: "生活护理", itemStyle: { color: "#E8833A" } },
          { value: 42, name: "健康监测", itemStyle: { color: "#6BBF59" } },
          { value: 26, name: "康复训练", itemStyle: { color: "#4A90D9" } },
          { value: 18, name: "心理关怀", itemStyle: { color: "#F5A623" } },
          { value: 12, name: "营养配餐", itemStyle: { color: "#8B7355" } },
        ],
      },
    ],
  };
  serviceInstance.setOption(option);
  window.addEventListener("resize", () => serviceInstance?.resize());
};

// ===== 3. 入住/退住趋势折线图 =====
const initTrendChart = () => {
  trendInstance = echarts.init(trendChart.value);
  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "cross" },
      formatter: function (params) {
        let html = `<strong>${params[0].name}</strong><br/>`;
        params.forEach((p) => {
          html += `${p.marker} ${p.seriesName}: <strong>${p.value}</strong> 人<br/>`;
        });
        return html;
      },
    },
    legend: {
      data: ["入住", "退住"],
      right: "5%",
      top: "0%",
      textStyle: { color: "#4A3728", fontSize: 12 },
      itemWidth: 16,
      itemHeight: 10,
    },
    grid: {
      left: "8%",
      right: "5%",
      top: "18%",
      bottom: "15%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
      axisLine: { lineStyle: { color: "#EDE6DE" } },
      axisLabel: { color: "#8B7355", fontSize: 11 },
      axisTick: { show: false },
    },
    yAxis: {
      type: "value",
      axisLine: { show: false },
      axisLabel: { color: "#8B7355", fontSize: 11 },
      splitLine: {
        lineStyle: { color: "rgba(232, 131, 58, 0.08)", type: "dashed" },
      },
    },
    series: [
      {
        name: "入住",
        type: "line",
        data: [5, 8, 3, 7, 6, 4, 9],
        smooth: true,
        symbol: "circle",
        symbolSize: 8,
        lineStyle: {
          width: 3,
          shadowBlur: 8,
          shadowOffsetY: 4,
          shadowColor: "rgba(232, 131, 58, 0.2)",
        },
        itemStyle: {
          color: "#E8833A",
          borderWidth: 2,
          borderColor: "#fff",
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "rgba(232, 131, 58, 0.25)" },
            { offset: 1, color: "rgba(232, 131, 58, 0.02)" },
          ]),
        },
      },
      {
        name: "退住",
        type: "line",
        data: [2, 3, 1, 4, 3, 2, 5],
        smooth: true,
        symbol: "diamond",
        symbolSize: 8,
        lineStyle: {
          width: 3,
          shadowBlur: 8,
          shadowOffsetY: 4,
          shadowColor: "rgba(232, 92, 92, 0.2)",
        },
        itemStyle: {
          color: "#E85C5C",
          borderWidth: 2,
          borderColor: "#fff",
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "rgba(232, 92, 92, 0.2)" },
            { offset: 1, color: "rgba(232, 92, 92, 0.02)" },
          ]),
        },
      },
    ],
  };
  trendInstance.setOption(option);
  window.addEventListener("resize", () => trendInstance?.resize());
};

// ===== 4. 健康异常分类环形图 =====
const initAbnormalChart = () => {
  abnormalInstance = echarts.init(abnormalChart.value);
  const option = {
    tooltip: {
      trigger: "item",
      formatter: "{a} <br/>{b}: {c} 例 ({d}%)",
    },
    legend: {
      orient: "vertical",
      right: "5%",
      top: "center",
      itemWidth: 12,
      itemHeight: 12,
      textStyle: { color: "#4A3728", fontSize: 12 },
    },
    series: [
      {
        name: "异常类型",
        type: "pie",
        radius: ["45%", "72%"],
        center: ["40%", "50%"],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 8,
          borderColor: "#fff",
          borderWidth: 2,
          shadowBlur: 10,
          shadowColor: "rgba(0,0,0,0.06)",
        },
        label: {
          show: true,
          color: "#8B7355",
          fontSize: 11,
          formatter: "{d}%",
        },
        labelLine: {
          lineStyle: { color: "#EDE6DE" },
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 20,
            shadowColor: "rgba(0,0,0,0.15)",
          },
        },
        data: [
          { value: 1, name: "血压异常", itemStyle: { color: "#E85C5C" } },
          { value: 1, name: "血糖异常", itemStyle: { color: "#F5A623" } },
          { value: 1, name: "情绪异常", itemStyle: { color: "#E8833A" } },
        ],
      },
    ],
  };
  abnormalInstance.setOption(option);
  window.addEventListener("resize", () => abnormalInstance?.resize());
};

// ===== 初始化所有图表 =====
onMounted(() => {
  nextTick(() => {
    initAgeChart();
    initServiceChart();
    initTrendChart();
    initAbnormalChart();
  });
});

// ===== 组件销毁时释放 =====
onUnmounted(() => {
  ageInstance?.dispose();
  serviceInstance?.dispose();
  trendInstance?.dispose();
  abnormalInstance?.dispose();
});
</script>

<style scoped>
.dashboard-charts {
  width: 100%;
  height: 100%;
  padding: 16px;
  background: #fdf8f3;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;
}

.chart-row {
  flex: 1;
  margin: 0 -8px !important;
  min-height: 0;
}

.chart-row:first-child {
  margin-bottom: 16px !important;
}

.chart-col {
  display: flex;
  height: 100%;
  padding: 0 8px !important;
}

/* ===== 图表卡片 ===== */
.chart-card {
  flex: 1;
  padding: 16px 20px 12px;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 4px 20px rgba(74, 55, 40, 0.06);
  border: 1px solid rgba(232, 131, 58, 0.06);
  display: flex;
  flex-direction: column;
  width: 100%;
  transition: all 0.3s;
}

.chart-card:hover {
  box-shadow: 0 8px 30px rgba(232, 131, 58, 0.1);
  border-color: rgba(232, 131, 58, 0.12);
}

/* ===== 图表头部 ===== */
.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  flex-shrink: 0;
}

.chart-title {
  font-size: 14px;
  font-weight: 600;
  color: #4a3728;
  letter-spacing: 0.3px;
}

/* ===== 图表容器 ===== */
.chart-container {
  flex: 1;
  width: 100%;
  min-height: 0;
}

/* ===== 滚动条隐藏 ===== */
.dashboard-charts::-webkit-scrollbar {
  display: none;
}

/* ===== 响应式 ===== */
/* media是用于媒体查询的CSS选择器，用于根据屏幕尺寸调整样式。 */
@media (max-width: 768px) {
  .dashboard-charts {
    padding: 12px;
  }
  .chart-col {
    flex: 0 0 100%;
    max-width: 100%;
  }
  .chart-row:first-child {
    margin-bottom: 12px !important;
  }
  .chart-row .chart-col {
    margin-bottom: 12px;
  }
  .chart-row .chart-col:last-child {
    margin-bottom: 0;
  }
  .chart-card {
    padding: 12px 14px 10px;
    min-height: 200px;
  }
  .chart-title {
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .chart-card {
    min-height: 180px;
    padding: 10px 12px 8px;
  }
  .chart-title {
    font-size: 12px;
  }
}
</style>
