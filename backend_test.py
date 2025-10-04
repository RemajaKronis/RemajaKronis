import requests
import sys
import json
from datetime import datetime, timezone
import uuid

class TaskManagerAPITester:
    def __init__(self, base_url="https://taskflow-1271.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_task_ids = []

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        if data:
            print(f"   Data: {json.dumps(data, indent=2)}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            print(f"   Response Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2, default=str)}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {json.dumps(error_data, indent=2)}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_get_all_tasks_empty(self):
        """Test getting all tasks when empty"""
        return self.run_test("Get All Tasks (Empty)", "GET", "tasks", 200)

    def test_create_task_minimal(self):
        """Test creating a task with minimal data"""
        task_data = {
            "title": "Test Task 1",
            "description": "This is a test task"
        }
        success, response = self.run_test("Create Task (Minimal)", "POST", "tasks", 200, task_data)
        if success and 'id' in response:
            self.created_task_ids.append(response['id'])
            return True, response
        return False, {}

    def test_create_task_full(self):
        """Test creating a task with all fields"""
        task_data = {
            "title": "Test Task 2 - Full Data",
            "description": "This is a comprehensive test task",
            "status": "In Progress",
            "priority": "High",
            "category": "Work",
            "due_date": "2024-12-31T23:59:59Z"
        }
        success, response = self.run_test("Create Task (Full Data)", "POST", "tasks", 200, task_data)
        if success and 'id' in response:
            self.created_task_ids.append(response['id'])
            return True, response
        return False, {}

    def test_get_all_tasks_with_data(self):
        """Test getting all tasks when data exists"""
        return self.run_test("Get All Tasks (With Data)", "GET", "tasks", 200)

    def test_get_task_by_id(self, task_id):
        """Test getting a specific task by ID"""
        return self.run_test(f"Get Task by ID", "GET", f"tasks/{task_id}", 200)

    def test_update_task(self, task_id):
        """Test updating a task"""
        update_data = {
            "title": "Updated Test Task",
            "status": "Done",
            "priority": "Low"
        }
        return self.run_test("Update Task", "PUT", f"tasks/{task_id}", 200, update_data)

    def test_filter_tasks_by_status(self):
        """Test filtering tasks by status"""
        return self.run_test("Filter Tasks by Status", "GET", "tasks", 200, params={"status": "Done"})

    def test_filter_tasks_by_category(self):
        """Test filtering tasks by category"""
        return self.run_test("Filter Tasks by Category", "GET", "tasks", 200, params={"category": "Work"})

    def test_filter_tasks_by_priority(self):
        """Test filtering tasks by priority"""
        return self.run_test("Filter Tasks by Priority", "GET", "tasks", 200, params={"priority": "High"})

    def test_delete_task(self, task_id):
        """Test deleting a task"""
        return self.run_test("Delete Task", "DELETE", f"tasks/{task_id}", 200)

    def test_get_nonexistent_task(self):
        """Test getting a non-existent task"""
        fake_id = str(uuid.uuid4())
        return self.run_test("Get Non-existent Task", "GET", f"tasks/{fake_id}", 404)

    def test_update_nonexistent_task(self):
        """Test updating a non-existent task"""
        fake_id = str(uuid.uuid4())
        update_data = {"title": "Should not work"}
        return self.run_test("Update Non-existent Task", "PUT", f"tasks/{fake_id}", 404, update_data)

    def test_delete_nonexistent_task(self):
        """Test deleting a non-existent task"""
        fake_id = str(uuid.uuid4())
        return self.run_test("Delete Non-existent Task", "DELETE", f"tasks/{fake_id}", 404)

    def test_create_task_invalid_data(self):
        """Test creating a task with invalid data"""
        task_data = {
            "title": "",  # Empty title should fail
            "description": "This should fail"
        }
        return self.run_test("Create Task (Invalid - Empty Title)", "POST", "tasks", 422, task_data)

def main():
    print("🚀 Starting Task Manager API Tests")
    print("=" * 50)
    
    tester = TaskManagerAPITester()
    
    # Test API connectivity
    print("\n📡 Testing API Connectivity...")
    success, _ = tester.test_api_root()
    if not success:
        print("❌ API is not accessible. Stopping tests.")
        return 1

    # Test basic CRUD operations
    print("\n📝 Testing CRUD Operations...")
    
    # Test empty state
    tester.test_get_all_tasks_empty()
    
    # Create tasks
    success1, task1 = tester.test_create_task_minimal()
    success2, task2 = tester.test_create_task_full()
    
    if not (success1 and success2):
        print("❌ Task creation failed. Stopping tests.")
        return 1
    
    # Test reading tasks
    tester.test_get_all_tasks_with_data()
    
    if tester.created_task_ids:
        task_id = tester.created_task_ids[0]
        tester.test_get_task_by_id(task_id)
        
        # Test updating
        tester.test_update_task(task_id)
    
    # Test filtering
    print("\n🔍 Testing Filtering...")
    tester.test_filter_tasks_by_status()
    tester.test_filter_tasks_by_category()
    tester.test_filter_tasks_by_priority()
    
    # Test error cases
    print("\n⚠️ Testing Error Cases...")
    tester.test_get_nonexistent_task()
    tester.test_update_nonexistent_task()
    tester.test_delete_nonexistent_task()
    tester.test_create_task_invalid_data()
    
    # Clean up - delete created tasks
    print("\n🧹 Cleaning Up...")
    for task_id in tester.created_task_ids:
        tester.test_delete_task(task_id)
    
    # Final results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"❌ {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())