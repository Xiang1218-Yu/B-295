#!/bin/bash

# 本地数据库设置脚本
# 创建数据库并设置权限

echo "🗄️  设置本地 PostgreSQL 数据库..."

# 检查 PostgreSQL 是否运行
if ! pg_isready -q; then
    echo "❌ PostgreSQL 未运行，请先启动 PostgreSQL"
    exit 1
fi

echo "✅ PostgreSQL 正在运行"

# 创建数据库（如果不存在）
echo "📝 创建数据库 miniblend..."
psql postgres -c "CREATE DATABASE miniblend;" 2>/dev/null && echo "✅ 数据库创建成功" || echo "⚠️  数据库已存在"

# 授予权限
echo "🔐 设置数据库权限..."
psql miniblend -c "GRANT ALL PRIVILEGES ON SCHEMA public TO postgres;" 2>/dev/null && echo "✅ Schema 权限设置成功" || echo "⚠️  Schema 权限设置失败"

psql miniblend -c "ALTER DATABASE miniblend OWNER TO postgres;" 2>/dev/null && echo "✅ 数据库所有者设置成功" || echo "⚠️  所有者设置失败"

echo ""
echo "🎉 数据库设置完成！"
echo ""
echo "现在可以运行: make dev 或 npm run dev"
