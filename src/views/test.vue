<template>
  <div class="dashboard-warm">
    <!-- 顶部问候 -->
    <div class="dashboard-header">
      <div class="greeting">
        <div class="greeting-icon">🌅</div>
        <div>
          <h2>早上好，张三</h2>
          <p>今日已有 <span class="highlight">12</span> 位长者入住</p>
        </div>
      </div>
      <div class="header-time">
        <div class="weather">☀️ 26°C</div>
        <div class="date">{{ currentDate }}</div>
      </div>
    </div>

    <!-- KPI 卡片 -->
    <el-row :gutter="20" class="kpi-row">
      <el-col :span="4" v-for="item in kpiData" :key="item.label">
        <div class="kpi-card-warm" @click="handleKpiClick(item)">
          <!-- 装饰 -->
          <div class="kpi-decoration"></div>
          <div class="kpi-glow" :style="{ background: item.glowColor }"></div>

          <div class="kpi-top">
            <div class="kpi-icon" :style="{ background: item.iconBg }">
              <i :class="item.icon" :style="{ color: item.iconColor }"></i>
            </div>
            <div class="kpi-trend" :class="item.trendType">
              <i :class="item.trendIcon"></i>
              <span>{{ item.trendText }}</span>
            </div>
          </div>

          <div class="kpi-content">
            <div class="kpi-number">
              {{ item.value }}
              <span class="kpi-unit">{{ item.unit }}</span>
            </div>
            <div class="kpi-label">{{ item.label }}</div>
          </div>

          <div class="kpi-progress">
            <div
              class="progress-bar"
              :style="{
                width: item.progress + '%',
                background: item.progressGradient,
              }"
            ></div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 - 温暖风格 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="14">
        <el-card
          class="chart-card-warm"
          shadow="never"
          body-style="{ padding: '24px' }"
        >
          <div slot="header" class="card-header-warm">
            <div class="header-left">
              <span class="header-dot" style="background: #e8833a"></span>
              <span class="header-title">入住/退住趋势</span>
            </div>
            <div class="header-right">
              <el-radio-group v-model="trendType" size="small">
                <el-radio-button label="week">周</el-radio-button>
                <el-radio-button label="month">月</el-radio-button>
              </el-radio-group>
            </div>
          </div>
          <div ref="trendChart" style="height: 320px"></div>
        </el-card>
      </el-col>
      <el-col :span="10">
        <el-card
          class="chart-card-warm"
          shadow="never"
          body-style="{ padding: '24px' }"
        >
          <div slot="header" class="card-header-warm">
            <div class="header-left">
              <span class="header-dot" style="background: #6bbf59"></span>
              <span class="header-title">护理服务统计</span>
            </div>
          </div>
          <div ref="nursingChart" style="height: 320px"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="8">
        <el-card
          class="chart-card-warm"
          shadow="never"
          body-style="{ padding: '24px' }"
        >
          <div slot="header" class="card-header-warm">
            <div class="header-left">
              <span class="header-dot" style="background: #f5a623"></span>
              <span class="header-title">异常类型分布</span>
            </div>
          </div>
          <div ref="pieChart" style="height: 280px"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card
          class="chart-card-warm"
          shadow="never"
          body-style="{ padding: '24px' }"
        >
          <div slot="header" class="card-header-warm">
            <div class="header-left">
              <span class="header-dot" style="background: #4a90d9"></span>
              <span class="header-title">年龄分布</span>
            </div>
          </div>
          <div ref="ageChart" style="height: 280px"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <div class="right-panel">
          <!-- 床位使用 - 环形图 -->
          <el-card
            class="chart-card-warm"
            shadow="never"
            body-style="{ padding: '24px' }"
          >
            <div slot="header" class="card-header-warm">
              <div class="header-left">
                <span class="header-dot" style="background: #8b7355"></span>
                <span class="header-title">床位使用</span>
              </div>
            </div>
            <div ref="bedChart" style="height: 150px"></div>
            <div class="bed-stats">
              <div class="stat-item">
                <span class="stat-dot" style="background: #6bbf59"></span>
                <span>已占用 <strong>87%</strong></span>
              </div>
              <div class="stat-item">
                <span class="stat-dot" style="background: #e8ddd4"></span>
                <span>空闲 <strong>13%</strong></span>
              </div>
            </div>
          </el-card>

          <!-- 快捷操作 -->
          <div class="quick-actions">
            <div class="action-item" @click="handleAction('入住')">
              <div
                class="action-icon"
                style="background: #f0f9ec; color: #6bbf59"
              >
                🏠
              </div>
              <span>入住登记</span>
            </div>
            <div class="action-item" @click="handleAction('护理')">
              <div
                class="action-icon"
                style="background: #edf4fa; color: #4a90d9"
              >
                ❤️
              </div>
              <span>护理记录</span>
            </div>
            <div class="action-item" @click="handleAction('外出')">
              <div
                class="action-icon"
                style="background: #fef8ed; color: #f5a623"
              >
                🚶
              </div>
              <span>外出登记</span>
            </div>
            <div class="action-item" @click="handleAction('异常')">
              <div
                class="action-icon"
                style="background: #fdeeee; color: #e85c5c"
              >
                ⚠️
              </div>
              <span>异常上报</span>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 实时动态 -->
    <el-row>
      <el-col :span="24">
        <el-card class="dynamic-card-warm" shadow="never">
          <div slot="header" class="card-header-warm">
            <div class="header-left">
              <span class="header-dot" style="background: #e8833a"></span>
              <span class="header-title">🏥 实时动态</span>
            </div>
            <div class="header-right">
              <span class="live-dot"></span>
              <span class="live-text">直播中</span>
            </div>
          </div>
          <div class="dynamic-list">
            <div
              v-for="(item, index) in dynamics"
              :key="item.id"
              class="dynamic-item-warm"
            >
              <div class="dynamic-time">{{ item.time }}</div>
              <div class="dynamic-content">
                <div
                  class="dynamic-avatar"
                  :style="{ background: item.avatarBg }"
                >
                  {{ item.avatar }}
                </div>
                <div class="dynamic-text">
                  <span class="dynamic-name">{{ item.name }}</span>
                  <span class="dynamic-action">{{ item.action }}</span>
                  <span class="dynamic-target">{{ item.target }}</span>
                </div>
                <el-tag :type="item.tagType" size="small" effect="plain">
                  {{ item.tag }}
                </el-tag>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.dashboard-warm {
  padding: 24px;
  background: #fdf8f3;
  min-height: calc(100vh - 60px);
}

/* ===== 顶部问候 ===== */
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
  background: linear-gradient(135deg, #fff5ed 0%, #ffffff 100%);
  padding: 20px 28px;
  border-radius: 24px;
  box-shadow: 0 4px 20px rgba(232, 131, 58, 0.08);
}

.greeting {
  display: flex;
  align-items: center;
  gap: 16px;
}

.greeting-icon {
  font-size: 40px;
}

.greeting h2 {
  font-size: 22px;
  font-weight: 700;
  color: #4a3728;
  margin: 0 0 4px 0;
}

.greeting p {
  color: #8b7355;
  margin: 0;
  font-size: 14px;
}

.greeting .highlight {
  color: #e8833a;
  font-weight: 700;
  font-size: 18px;
}

.header-time {
  text-align: right;
}

.weather {
  font-size: 20px;
  font-weight: 600;
  color: #4a3728;
}

.date {
  color: #8b7355;
  font-size: 14px;
  margin-top: 4px;
}

/* ===== KPI卡片 ===== */
.kpi-card-warm {
  position: relative;
  padding: 18px 20px 14px;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 4px 20px rgba(74, 55, 40, 0.06);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  cursor: pointer;
  min-height: 120px;
}

.kpi-card-warm:hover {
  transform: translateY(-8px) scale(1.01);
  box-shadow: 0 16px 48px rgba(232, 131, 58, 0.18);
}

.kpi-card-warm:hover .kpi-glow {
  opacity: 1;
}

/* 发光效果 */
.kpi-glow {
  position: absolute;
  top: -60%;
  right: -30%;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  opacity: 0;
  transition: opacity 0.6s;
  filter: blur(40px);
}

.kpi-decoration {
  position: absolute;
  top: -40px;
  right: -40px;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: rgba(232, 131, 58, 0.06);
}

.kpi-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
  position: relative;
  z-index: 1;
}

.kpi-icon {
  width: 40px;
  height: 40px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  background: #fff5ed;
  backdrop-filter: blur(4px);
}

.kpi-trend {
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
}

.kpi-trend.up {
  color: #6bbf59;
  background: rgba(107, 191, 89, 0.12);
}

.kpi-trend.down {
  color: #e85c5c;
  background: rgba(232, 92, 92, 0.12);
}

.kpi-content {
  position: relative;
  z-index: 1;
}

.kpi-number {
  font-size: 32px;
  font-weight: 800;
  color: #4a3728;
  line-height: 1.2;
  letter-spacing: -1px;
}

.kpi-unit {
  font-size: 14px;
  font-weight: 500;
  color: #8b7355;
  margin-left: 2px;
}

.kpi-label {
  font-size: 13px;
  color: #8b7355;
  margin-top: 2px;
  font-weight: 500;
}

/* ===== 图表卡片 ===== */
.chart-card-warm {
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 4px 20px rgba(74, 55, 40, 0.06);
  transition: box-shadow 0.3s;
  margin-bottom: 20px;
}

.chart-card-warm:hover {
  box-shadow: 0 8px 30px rgba(232, 131, 58, 0.1);
}

.card-header-warm {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #f5f0eb;
  padding-bottom: 12px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.header-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}

.header-title {
  font-size: 15px;
  font-weight: 600;
  color: #4a3728;
}

/* ===== 床位使用 ===== */
.bed-stats {
  display: flex;
  justify-content: center;
  gap: 32px;
  margin-top: 8px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #8b7355;
}

.stat-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}

.stat-item strong {
  color: #4a3728;
}

/* ===== 快捷操作 ===== */
.quick-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 16px;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: #ffffff;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 12px rgba(74, 55, 40, 0.06);
}

.action-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(232, 131, 58, 0.12);
}

.action-icon {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.action-item span {
  font-size: 13px;
  font-weight: 500;
  color: #4a3728;
}

/* ===== 实时动态 ===== */
.dynamic-card-warm {
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 4px 20px rgba(74, 55, 40, 0.06);
}

.live-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #e85c5c;
  animation: pulse-dot 1.5s ease-in-out infinite;
}

@keyframes pulse-dot {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.4;
    transform: scale(0.8);
  }
}

.live-text {
  font-size: 12px;
  color: #e85c5c;
  font-weight: 600;
  margin-left: 6px;
}

.dynamic-list {
  max-height: 220px;
  overflow-y: auto;
}

.dynamic-item-warm {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px 0;
  border-bottom: 1px solid #f5f0eb;
}

.dynamic-item-warm:last-child {
  border-bottom: none;
}

.dynamic-time {
  font-size: 12px;
  color: #c4b5a3;
  min-width: 48px;
  font-weight: 500;
}

.dynamic-content {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.dynamic-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.dynamic-text {
  flex: 1;
}

.dynamic-name {
  font-weight: 600;
  color: #4a3728;
}

.dynamic-action {
  color: #8b7355;
  margin: 0 4px;
}

.dynamic-target {
  color: #e8833a;
  font-weight: 500;
}

/* 右侧面板 */
.right-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
