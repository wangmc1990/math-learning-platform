#!/bin/bash

echo "=============================================="
echo "    数学学习平台 - Docker 一键部署脚本"
echo "=============================================="

APP_NAME="math-lab"
APP_DIR="/opt/$APP_NAME"

echo ""
echo "1. 检查 Docker 环境..."
echo "----------------------"

if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，正在安装..."
    curl -fsSL https://get.docker.com | bash
    sudo systemctl start docker
    sudo systemctl enable docker
    echo "✅ Docker 安装完成"
else
    echo "✅ Docker: $(docker --version)"
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose 未安装，正在安装..."
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
    echo "✅ Docker Compose 安装完成"
else
    echo "✅ Docker Compose: $(docker-compose --version)"
fi

echo ""
echo "2. 创建应用目录..."
echo "-------------------"

if [ -d "$APP_DIR" ]; then
    echo "⚠️  目录已存在，备份旧版本..."
    sudo mv "$APP_DIR" "$APP_DIR.backup.$(date +%Y%m%d_%H%M%S)"
fi

sudo mkdir -p "$APP_DIR"
sudo chown "$USER":"$USER" "$APP_DIR"
echo "✅ 目录创建成功: $APP_DIR"

echo ""
echo "3. 上传项目文件..."
echo "-------------------"

echo "请将项目文件上传到服务器的 $APP_DIR 目录"
echo "需要上传的文件："
echo "  - docker-compose.yml"
echo "  - Dockerfile"
echo "  - nginx.conf"
echo "  - package.json"
echo "  - package-lock.json"
echo "  - next.config.js"
echo "  - tailwind.config.js"
echo "  - postcss.config.js"
echo "  - app/ (整个目录)"
echo "  - components/ (整个目录)"
echo "  - core/ (整个目录)"
echo "  - lib/ (整个目录)"
echo ""
read -p "按 Enter 键继续（假设文件已上传）..."

echo ""
echo "4. 配置域名..."
echo "--------------"

read -p "请输入你的域名（如 math.example.com）: " DOMAIN

sed -i "s/YOUR_DOMAIN/$DOMAIN/g" "$APP_DIR/nginx.conf"
echo "✅ 域名配置完成: $DOMAIN"

echo ""
echo "5. 启动服务..."
echo "--------------"

cd "$APP_DIR"
docker-compose up -d

echo ""
echo "等待服务启动..."
sleep 10

echo ""
echo "6. 验证部署..."
echo "--------------"

if docker ps | grep -q "math-lab"; then
    echo "✅ 容器启动成功"
    
    if curl -s -o /dev/null -w "%{http_code}" "http://localhost" | grep -q "200"; then
        echo "✅ 应用运行正常"
    else
        echo "⚠️  应用可能还在启动中，稍后再试"
    fi
else
    echo "❌ 容器启动失败，请检查日志"
    docker-compose logs
    exit 1
fi

echo ""
echo "=============================================="
echo "              部署完成！"
echo "=============================================="
echo ""
echo "访问地址: http://$DOMAIN"
echo ""
echo "常用命令:"
echo "  docker-compose logs -f      # 查看日志"
echo "  docker-compose restart      # 重启服务"
echo "  docker-compose down         # 停止服务"
echo "  docker-compose up -d --build # 更新项目"
echo ""
echo "SSL 证书配置:"
echo "  1. 将证书文件放在 $APP_DIR/ssl/ 目录"
echo "  2. 证书文件命名为: fullchain.pem 和 privkey.pem"
echo "  3. 修改 nginx.conf 添加 HTTPS 配置"
echo ""
