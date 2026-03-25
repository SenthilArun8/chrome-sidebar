# Mock Data Testing Guide

This guide explains how to test the Class Navigator AI using mock event datasets.

## Quick Start

1. **Open the Extension**
   - Open the Chrome extension sidebar
   - Navigate to the "Classes" tab (graduation cap icon)

2. **Enable Mock Mode**
   - Scroll down to the "🧪 Mock Data Testing" section
   - Click the "Enable Mock Mode" toggle button (should turn pink when enabled)
   - The scenario selector will appear

3. **Choose a Test Scenario**
   - Select a scenario from the dropdown menu
   - The calendar will automatically refresh with mock data

4. **Test the AI**
   - Click "Manual Class Check" to test the AI decision-making
   - Start the agent to see live notifications based on mock data

## Available Test Scenarios

### 1. **Urgent Class** (Default)
- **Scenario**: Class starting in 12 minutes
- **Event**: CS 101 - Data Structures at Engineering Building Room 204
- **Use Case**: Tests urgent departure notifications
- **Expected Behavior**: AI should recommend leaving immediately

### 2. **Class in 30 Minutes**
- **Scenario**: Comfortable time buffer
- **Event**: MATH 205 - Linear Algebra at Science Hall Room 101
- **Use Case**: Tests normal notification timing
- **Expected Behavior**: AI should wait before notifying

### 3. **Far Away Class**
- **Scenario**: Class requiring 20+ minutes travel time
- **Event**: BIO 301 - Molecular Biology at Medical Center Auditorium
- **Use Case**: Tests travel time calculations for distant locations
- **Expected Behavior**: Earlier notification due to distance

### 4. **Back-to-Back Classes**
- **Scenario**: Two consecutive classes with no break
- **Events**:
  - PHYS 202 at Physics Building
  - CHEM 201 at Chemistry Lab (immediately after)
- **Use Case**: Tests handling of tight schedules
- **Expected Behavior**: Critical timing notifications

### 5. **Already Late**
- **Scenario**: Class that started 5 minutes ago
- **Event**: ECON 101 at Business School
- **Use Case**: Tests handling of missed/late scenarios
- **Expected Behavior**: Urgent notification or skip

### 6. **Multiple Classes**
- **Scenario**: Full day schedule with 3 classes
- **Events**: CS 201, ENG 304, STAT 301
- **Use Case**: Tests prioritization of multiple events
- **Expected Behavior**: Notifications for next upcoming class

### 7. **All-Day Event**
- **Scenario**: Conference or special event
- **Event**: Tech Conference 2024 at Student Union Center
- **Use Case**: Tests handling of all-day events
- **Expected Behavior**: Different notification strategy

### 8. **Close By Class**
- **Scenario**: Class only 5 minutes away
- **Event**: ART 201 at Library Room 102
- **Use Case**: Tests short travel time scenarios
- **Expected Behavior**: Later notification timing

### 9. **Complex Schedule**
- **Scenario**: Mix of urgent, medium, and far-future classes
- **Events**: PHY 101 (10 min), PSY 201 (90 min), MUS 101 (3 hours)
- **Use Case**: Tests comprehensive scheduling logic
- **Expected Behavior**: Appropriate timing for each class

## Testing Workflow

### Basic Test
1. Enable mock mode
2. Select "Urgent Class" scenario
3. Click "Manual Class Check"
4. Observe the AI's decision in the test results
5. Check if a notification would be sent

### Live Agent Test
1. Enable mock mode
2. Select a scenario
3. Start the Class Navigator AI
4. Wait for the 5-minute check interval
5. Observe notifications when timing is appropriate

### Scenario Comparison
1. Enable mock mode
2. Select "Class in 30 Minutes"
3. Click "Manual Class Check" - note the result
4. Switch to "Urgent Class"
5. Click "Manual Class Check" again
6. Compare how the AI responds differently

## What Gets Tested

When using mock data, the following components are tested:

✅ **Calendar Event Parsing**
- Event structure validation
- Date/time handling
- Location extraction

✅ **AI Decision Making**
- Timing calculations
- Buffer time application
- User pattern analysis

✅ **Notification Logic**
- When to send notifications
- Message generation
- Urgency detection

❌ **NOT Tested (Mock Limitations)**
- Real Google Calendar integration
- Actual GPS location tracking
- Real-time Google Maps travel calculations
- OAuth authentication flow

## Mock Data Structure

Each mock event includes:
```javascript
{
  id: 'mock-urgent-1',
  summary: 'CS 101 - Data Structures',
  location: 'Engineering Building Room 204',
  description: 'Midterm exam - must not be late!',
  start: { dateTime: '2026-01-27T10:12:00Z' },
  end: { dateTime: '2026-01-27T11:12:00Z' }
}
```

## Switching Back to Real Data

1. Click the "Enable Mock Mode" toggle button again (turns gray)
2. The extension will immediately use your real Google Calendar
3. Click "Sync Calendar" to refresh with real events

## Troubleshooting

**Mock mode not working?**
- Check the browser console for errors
- Ensure `mock-data-service.js` is loaded (check Network tab)
- Verify CalendarService is initialized

**No events showing?**
- Make sure mock mode is enabled (button should be pink)
- Try switching scenarios
- Click "Sync Calendar" to force refresh

**AI not responding?**
- Check that API_CONFIG is properly set up
- Verify Vertex AI credentials (if testing full AI integration)
- Use "Manual Class Check" for immediate testing

## Advanced: Custom Scenarios

To create your own custom scenario:

```javascript
// In the browser console
const customEvent = window.MockDataService.createCustomEvent({
  title: 'My Custom Class',
  location: 'Custom Building Room 101',
  description: 'Test event',
  startMinutesFromNow: 15,
  durationMinutes: 60
});

window.MockDataService.saveCustomScenario([customEvent]);
window.MockDataService.setScenario('custom');
```

Then select "Custom scenario" from the dropdown.

## Tips for Testing

1. **Start Simple**: Begin with "Urgent Class" to verify basic functionality
2. **Test Edge Cases**: Use "Already Late" and "Back-to-Back" for error handling
3. **Observe Timing**: Different scenarios should trigger different AI responses
4. **Check Logs**: Open DevTools Console to see detailed AI reasoning
5. **Compare Results**: Switch between scenarios to see how AI adapts

## Integration with Real System

Mock mode integrates seamlessly:
- CalendarService automatically switches between mock/real data
- All other services (Location, Maps, AI) work normally
- Agent logic processes mock events identically to real events
- Notifications are generated the same way

This allows you to test the entire system without:
- Creating fake calendar events
- Waiting for real class times
- Moving to different locations physically
