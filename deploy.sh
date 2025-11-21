#!/bin/bash

# 部署脚本 - 用于将React应用部署到云服务器

echo "🚀 开始部署2025_love项目..."

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查是否提供了服务器信息
if [ $# -lt 1 ]; then
    echo -e "${RED}用法: $0 <服务器地址> [用户名]${NC}"
    echo -e "${YELLOW}示例: $0 your-server.com ubuntu${NC}"
    exit 1
fi

SERVER=$1
USER=${2:-root}
REMOTE_PATH="/var/www/2025_love"

echo -e "${YELLOW}📋 部署信息:${NC}"
echo "服务器: $SERVER"
echo "用户: $USER"
echo "远程路径: $REMOTE_PATH"

# 构建项目
echo -e "${YELLOW}🔨 构建项目...${NC}"
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ 构建失败${NC}"
    exit 1
fi

echo -e "${GREEN}✅ 构建成功${NC}"

# 创建部署目录
echo -e "${YELLOW}📁 创建远程目录...${NC}"
ssh $USER@$SERVER "sudo mkdir -p $REMOTE_PATH && sudo chown -R $USER:$USER $REMOTE_PATH"

# 上传文件
echo -e "${YELLOW}📤 上传文件到服务器...${NC}"
rsync -avz --delete dist/ $USER@$SERVER:$REMOTE_PATH/

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ 文件上传失败${NC}"
    exit 1
fi

echo -e "${GREEN}✅ 文件上传成功${NC}"

# 配置Nginx（如果存在的话）
echo -e "${YELLOW}⚙️ 配置Web服务器...${NC}"
ssh $USER@$SERVER "sudo cp /path/to/nginx.conf /etc/nginx/sites-available/2025_love 2>/dev/null || echo '请手动配置Nginx'"

echo -e "${GREEN}🎉 部署完成！${NC}"
echo -e "${YELLOW}请确保：${NC}"
echo "1. Nginx已正确配置并指向 $REMOTE_PATH"
echo "2. 防火墙允许80/443端口访问"
echo "3. 如需HTTPS，请配置SSL证书"
echo ""
echo -e "${GREEN}访问地址: http://$SERVER${NC}"
