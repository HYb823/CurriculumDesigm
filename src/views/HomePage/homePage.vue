<template>
  <div ref="chartRef" class="map" id="echarts"></div>
</template>
<script setup>
import { ref, onMounted, nextTick } from "vue";
import * as echarts from "echarts";
import test from "@/static/2.json";
import "echarts-gl";

const chartRef = ref(null);
const init = () => {
  const chart = echarts.init(chartRef.value);
  echarts.registerMap("test", test);
  const option = {
    geo3D: {
      map: "test",
      regionHeight: 2,
      regions: [
        {
          name: "1",
          height: 2, // 区域1的拉伸高度
          itemStyle: {
            // 地图样式
            color: "#bfd9f4", // 区域颜色
            opacity: 1,
          },
        },
      ],
      light: {
        main: {
          intensity: 1,
          shadow: true,
          shadowQuality: "high",
          shadowColor: "rgba(0, 0, 0, 0.5)",
        },
        ambient: {
          intensity: 0.5,
        },
      },
      viewControl: {
        distance: 100,
        alpha: 30,
        beta: 0,
        center: [114.579399, 36.396433, 0],
      },
      emphasis: {
        itemStyle: {
          color: "#333333",
          opacity: 1,
        },
      },
    },
  };
  console.log(chart);
  chart.setOption(option);

  window.addEventListener("resize", () => {
    chart.resize();
  });
};

onMounted(() => {
  nextTick(() => {
    const dom = document.getElementById("echarts");
    if (dom) {
      init();
      console.log(dom.clientWidth, dom.clientHeight);
    }
  });
});
</script>

<style scoped>
.map {
  width: 100%;
  height: 600px;
}
</style>
