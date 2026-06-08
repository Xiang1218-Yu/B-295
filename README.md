# Mini Blender Web

## 🛠 技术栈
- **Frontend**: React + Vite + TailwindCSS + Three.js (React Three Fiber)
- **Backend**: Node.js + Express + Prisma
- **Database**: PostgreSQL (Dockerized)

## 🚀 启动指南 (How to Run)
1. 确保 Docker Desktop 已启动。
2. 在根目录执行：
   ```bash
   docker compose up --build
   ```
3. 等待容器启动完成... (首次启动可能需要几分钟下载镜像和安装依赖)

## 🔗 服务地址 (Services)
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Database**: localhost:5432 (user: admin / pass: password)

## 🧪 功能说明
1. **基础建模**: 点击工具栏图标添加 立方体、球体、圆柱体、平面。
2. **选中编辑**: 点击场景中的物体选中，属性面板会显示其属性。
   - 支持修改 位置 (Position)、旋转 (Rotation)、缩放 (Scale)。
   - 支持修改 颜色 (Color)。
   - 选中物体时显示 3D 变换 Gizmo (TransformControls)。
3. **灯光系统**:
   - **创建**: 点击工具栏黄色图标添加 Point Light (点光源) 或 Directional Light (方向光)。
   - **编辑**: 选中灯光（显示为与灯光颜色一致的球体），在属性面板修改 Intensity (强度)、Distance (距离)、Decay (衰减)。
   - **交互**: 支持直接拖拽灯光球体移动位置，光照效果实时更新。
4. **视图控制**:
   - 左键拖拽: 旋转视图
   - 右键拖拽: 平移视图
   - 滚轮: 缩放视图
   - **快捷视图**: 点击左下角浮窗按钮切换 顶视图 (TOP)、前视图 (FRT)、侧视图 (SDE)、透视图 (Perspective)（打开项目列表时会自动隐藏）。
4. **项目管理**:
   - **Open Project**: 点击顶部 "Open Project..." 按钮，打开项目列表。
   - **Create**: 在列表底部输入新项目名称并保存。
   - **Load**: 点击 "Load" 加载已有项目。
   - **Delete**: 点击垃圾桶图标删除项目（点击红色按钮确认删除）。
   - **Save**: 将当前场景保存到后端数据库 (更新当前加载的项目；若删除当前项目，会自动切换回 Demo Project)。
   - **Export JSON**: 将当前场景导出为 JSON 文件下载。
5. **通知系统**:
   - 使用精美的 Toast 通知替代原生 Alert，提示保存成功、错误等信息。

## 🐳 Docker 配置说明
- **Backend**: 使用 `node:20-alpine`，已配置启动命令自动执行 `npx prisma db push` 和 `npx prisma generate`，确保数据库表结构自动同步，无需手动迁移。
- **Frontend**: 开发环境映射源码，支持热重载 (Hot Reload)。
- **Database**: 使用 `postgres:15-alpine`，数据持久化到 Docker Volume `db_data`。
- **镜像源**: 已配置 npm 淘宝镜像源以加速构建。

## ⚠️ 注意事项
- 如遇到端口冲突，请修改 `docker-compose.yml` 中的端口映射。
- 首次启动 backend 容器会执行 `npm install`，可能会花费一些时间，请耐心等待日志显示 `Server running on port 3000`。

## 📂 目录结构 (Directory Structure)
```
mini-blender-web/
├── README.md
├── docker-compose.yml
├── backend/                  # Node.js + Express + Prisma Backend
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma     # Database Schema
│   │   └── seed.ts           # Initial Data Seed
│   └── src/
│       └── index.ts          # API Entry Point
└── frontend/                 # React + Three.js Frontend
    ├── Dockerfile
    ├── index.html
    ├── nginx.conf
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.ts
    └── src/
        ├── App.tsx           # Main Application Layout
        ├── main.tsx          # Entry Point
        ├── index.css         # Global Styles
        ├── api.ts            # API Client
        ├── store/            # State Management (Zustand)
        │   ├── index.ts      # Main Store
        │   └── toastStore.ts # Toast Notifications Store
        ├── components/
        │   ├── PropertiesPanel.tsx # Right Panel: Object Properties
        │   ├── Toolbar.tsx         # Left Panel: Add Objects
        │   ├── Viewport.tsx        # Center: 3D Canvas
        │   ├── ViewControls.tsx    # View Switcher (Top/Front/Side)
        │   ├── ProjectList.tsx     # Project Management Modal
        │   └── Toast.tsx           # Toast Notification Component
```

## 🧪 测试与验收指南 (Test Guide)

本指南用于验证应用功能是否满足需求。

### 1. 环境准备
- 执行 `docker compose up --build`。
- 确认 Frontend (5173), Backend (3001), DB (5432) 均已启动。

### 2. 核心功能测试

#### 2.1 几何体创建 (Geometry Creation)
- **操作**: 点击左侧工具栏的各种图标 (立方体、球体、圆柱体、平面)。
- **预期**: 对应的 3D 物体出现在场景中心 `[0,0,0]`。

#### 2.2 灯光创建 (Lighting)
- **操作**: 点击黄色灯光图标 (Point/Directional)。
- **预期**: 灯光对象出现在场景中 (显示为彩色球体)。
- **编辑**: 选中灯光，调节 Intensity，场景亮度应发生变化 (实时响应)。
- **移动**: 拖拽灯光球体，光源位置实时改变，阴影和高光随之移动。

#### 2.2 物体选择与变换 (Selection & Transformation)
- **选择**:
  - **操作**: 左键点击场景中的物体。
  - **预期**: 物体高亮（或显示 Gizmo），右侧属性面板显示该物体数据。
- **变换 (位移/旋转/缩放)**:
  - **操作**: 拖动物体上的箭头 (Gizmo) 进行位移；或在右侧属性面板修改 Position/Rotation/Scale 数值。
  - **预期**: 物体在场景中实时移动 (拖拽时属性面板数值实时更新)。

#### 2.3 材质编辑 (Material)
- **操作**: 选中物体，在右侧属性面板修改：
  - **Color**: 颜色选择器。
  - **Metalness**: 金属度滑块 (0-1)。
  - **Roughness**: 粗糙度滑块 (0-1)。
- **预期**: 物体材质实时改变 (如 Metalness=1, Roughness=0 为镜面金属效果)。

#### 2.4 视图控制 (View Control)
- **操作**:
  - 左键拖拽空白处 -> 旋转视图
  - 右键拖拽空白处 -> 平移视图
  - 滚轮滚动 -> 缩放视图
  - 点击 "TOP", "FRT", "SDE" 按钮。
- **预期**: 摄像机移动流畅，点击按钮后平滑过渡到对应标准视图。
- **隐藏**: 点击 "Open Project..." 打开项目列表，视图控制按钮应自动隐藏。

#### 2.5 数据持久化 (Persistence)
- **Project Management**:
  - **操作**: 点击 "Open Project..." -> 输入名字 "New Test" -> 点击 "Save New"。
  - **预期**: 列表刷新显示新项目。
  - **操作**: 点击 "Load" 加载项目。
  - **预期**: 场景切换到该项目的数据，"Save" 按钮将更新该项目。
  - **操作**: 点击删除图标，再点击 "Confirm"。
  - **预期**: 项目从列表中移除。若删除的是当前项目，自动切换回 Demo Project。
  - **操作**: 尝试删除 "Demo Project"。
  - **预期**: 为了系统稳定性，Demo Project 删除按钮禁用。

#### 2.6 几何编辑 (Geometry Editing)
- **操作**:
  1. 在工具栏下方点击点/线/面图标切换模式 (Vertex/Edge/Face)。
  2. 场景中选中物体，会出现相应的编辑手柄（顶点为小球，边为中点，面为中心）。
  3. 拖拽手柄。
- **预期**: 物体的几何形状实时改变。
  - **Vertex**: 移动单个顶点。
  - **Edge**: 移动连接该边的两个顶点。
  - **Face**: 移动组成该面的三个顶点。

#### 2.7 其他操作
- **Save**:
  - **操作**: 修改场景后，点击顶部 "Save" 按钮。
  - **预期**: 弹出 "Project [Name] saved!" Toast 提示。
- **Export**:
  - **操作**: 点击顶部 "Export JSON" 按钮。
  - **预期**: 浏览器下载 `scene.json` 文件，内容包含当前场景的物体数据。

