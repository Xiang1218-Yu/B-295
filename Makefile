.PHONY: start start-build stop stop-all dev dev-local install db-push db-generate db-seed db-studio db-create help

# 默认目标
.DEFAULT_GOAL := help

# ==================== Docker 方式（推荐）====================
start: ## 一键启动所有服务（Docker）
	docker-compose up

start-build: ## 重新构建并启动所有服务
	docker-compose up --build

start-detached: ## 后台启动所有服务
	docker-compose up -d

stop: ## 停止所有服务
	docker-compose down

stop-all: ## 停止服务并删除数据卷
	docker-compose down -v

logs: ## 查看服务日志
	docker-compose logs -f

# ==================== 本地开发方式 ====================
dev: ## 本地开发模式（同时启动前后端）
	npx concurrently "make dev-backend" "make dev-frontend"

dev-backend: ## 启动后端开发服务器
	cd backend && npm run dev

dev-frontend: ## 启动前端开发服务器
	cd frontend && npm run dev

# ==================== 本地数据库管理 ====================
db-create: ## 创建本地数据库
	@echo "📝 创建数据库 miniblend..."
	@psql postgres -c "CREATE DATABASE miniblend;" 2>/dev/null && echo "✅ 数据库创建成功" || echo "⚠️  数据库已存在"

db-setup: db-create ## 初始化数据库（创建+推送架构+生成客户端）
	cd backend && npx prisma db push && npx prisma generate

db-reset-local: ## 重置本地数据库
	cd backend && npx prisma db push --force-reset && npm run seed

# ==================== 安装依赖 ====================
install: ## 安装所有依赖
	npm install
	cd backend && npm install
	cd ../frontend && npm install

# ==================== 数据库操作 ====================
db-push: ## 推送数据库架构
	cd backend && npx prisma db push

db-generate: ## 生成 Prisma Client
	cd backend && npx prisma generate

db-seed: ## 填充数据库种子数据
	cd backend && npm run seed

db-studio: ## 打开 Prisma Studio
	cd backend && npx prisma studio

db-reset: ## 重置数据库（推送架构+种子数据）
	cd backend && npx prisma db push && npm run seed

# ==================== 帮助 ====================
help: ## 显示帮助信息
	@echo ""
	@echo "\033[1;32mMini Blender - 可用命令\033[0m"
	@echo ""
	@echo "\033[1;33mDocker 方式（推荐，无需本地数据库）：\033[0m"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | grep -E '(start|stop|logs)' | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}'
	@echo ""
	@echo "\033[1;33m本地开发方式（需要本地 PostgreSQL）：\033[0m"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | grep -E '^(dev|db-create|db-setup|db-reset-local)' | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}'
	@echo ""
	@echo "\033[1;33m其他命令：\033[0m"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | grep -vE '(start|stop|logs|dev|db-create|db-setup|db-reset-local|help)' | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}'
	@echo ""
