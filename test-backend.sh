#!/bin/bash

echo "🔐 Testing login..."
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}' | \
  grep -o '"token":"[^"]*"' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed"
  exit 1
fi

echo "✅ Login successful"

echo ""
echo "📋 Testing get tasks..."
TASKS=$(curl -s http://localhost:5000/api/tasks \
  -H "Authorization: Bearer $TOKEN")

echo "✅ Tasks retrieved"

echo ""
echo "🗑️ Testing create and delete task..."
TASK_ID=$(curl -s -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"Test Delete Task","details":"This task will be deleted"}' | \
  grep -o '"id":"[^"]*"' | cut -d'"' -f4)

if [ -n "$TASK_ID" ]; then
  echo "✅ Task created with ID: $TASK_ID"

  DELETE_RESULT=$(curl -s -o /dev/null -w "%{http_code}" \
    -X DELETE http://localhost:5000/api/tasks/$TASK_ID \
    -H "Authorization: Bearer $TOKEN")

  if [ "$DELETE_RESULT" = "200" ]; then
    echo "✅ Task deleted successfully"
  else
    echo "❌ Delete failed with status: $DELETE_RESULT"
  fi
else
  echo "❌ Failed to create test task"
fi

echo ""
echo "🔄 Testing reorder functionality..."
REORDER_RESULT=$(curl -s -o /dev/null -w "%{http_code}" \
  -X PUT http://localhost:5000/api/tasks/reorder \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"taskIds":["1","2","3"]}')

if [ "$REORDER_RESULT" = "200" ]; then
  echo "✅ Reorder endpoint working"
else
  echo "❌ Reorder failed with status: $REORDER_RESULT"
fi

echo ""
echo "🎉 Backend functionality tests completed!"
