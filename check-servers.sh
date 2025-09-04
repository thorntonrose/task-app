#!/bin/bash

echo "=== Task App Server Status ==="
echo ""

# Check backend
echo -n "Backend (port 5000): "
if curl -s -f http://localhost:5000/api/health > /dev/null 2>&1; then
    echo "✅ Running"
else
    echo "❌ Not responding"
fi

# Check frontend
echo -n "Frontend (port 3000): "
if curl -s -f http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Running"
else
    echo "❌ Not responding"
fi

echo ""
echo "=== Process Status ==="
echo "Backend processes:"
ps aux | grep "node.*index\.js" | grep -v grep || echo "No backend processes found"

echo ""
echo "Frontend processes:"
ps aux | grep "react-scripts" | grep -v grep || echo "No frontend processes found"

echo ""
echo "=== Access URLs ==="
echo "Frontend: http://localhost:3000"
echo "Backend API: http://localhost:5000"
echo "Health Check: http://localhost:5000/api/health"
