# Project Selection Feature - Testing Checklist

## Flow
1. Enter org slug and access token → Save
2. Projects dropdown appears and loads automatically
3. Select a project from dropdown
4. Green "Connected!" message shows org + project
5. Now "Test Rule" button works
6. Events are fetched only from selected project

## Expected Behavior
- ✅ Projects load automatically after saving credentials
- ✅ Dropdown shows: "Project Name (slug)"
- ✅ Required field (red asterisk)
- ✅ isAuthenticated = false until project selected
- ✅ Rule builder disabled until authenticated
- ✅ Events scoped to selected project

## Error States
- Loading projects shows "Loading projects..."
- Failed fetch shows error message
- No projects shows "No projects found"
- Missing project on test shows "Please select a project"
