import React, { useState } from 'react';
import { getEventRecommendations, trackUserInteraction } from '../services/recommendationService';
import { getAllEvents } from '../services/eventService';

const RecommendationTest = () => {
  const [testResults, setTestResults] = useState('');
  const [loading, setLoading] = useState(false);

  const runTests = async () => {
    setLoading(true);
    let results = 'Running Recommendation System Tests...\n\n';
    
    try {
      // Test 1: Check if events exist
      results += '1. Testing getAllEvents()...\n';
      const eventsData = await getAllEvents();
      results += `   ✅ Found ${eventsData.events?.length || 0} events\n`;
      
      if (eventsData.events?.length > 0) {
        const firstEvent = eventsData.events[0];
        results += `   First event: ${firstEvent.title} (ID: ${firstEvent._id})\n`;
        
        // Test 2: Check token
        const token = localStorage.getItem('token');
        results += `\n2. Authentication check...\n`;
        results += `   Token exists: ${token ? 'Yes' : 'No'}\n`;
        
        // Test 3: Test recommendation API
        results += `\n3. Testing recommendation API...\n`;
        try {
          const recData = await getEventRecommendations(firstEvent._id, 2);
          results += `   ✅ API call successful\n`;
          results += `   Recommendations received: ${recData.recommendations?.length || 0}\n`;
        } catch (recErr) {
          results += `   ❌ API call failed: ${recErr.message}\n`;
        }
        
        // Test 4: Test tracking
        results += `\n4. Testing interaction tracking...\n`;
        try {
          await trackUserInteraction({
            action: 'test',
            eventId: firstEvent._id,
            timestamp: new Date().toISOString()
          });
          results += `   ✅ Tracking successful\n`;
        } catch (trackErr) {
          results += `   ⚠️ Tracking failed (non-critical): ${trackErr.message}\n`;
        }
        
      } else {
        results += '   ❌ No events found - this is why recommendations are empty!\n';
        results += '   Solution: Add some events to the database first.\n';
      }
      
    } catch (err) {
      results += `❌ Test failed: ${err.message}\n`;
    }
    
    results += '\n--- Test Complete ---';
    setTestResults(results);
    setLoading(false);
  };

  return (
    <div className="bg-gray-100 p-4 rounded-lg m-4">
      <h3 className="text-lg font-semibold mb-4">Recommendation System Debug</h3>
      
      <button
        onClick={runTests}
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Running Tests...' : 'Run Debug Tests'}
      </button>
      
      {testResults && (
        <pre className="mt-4 bg-white p-4 rounded border text-sm overflow-auto max-h-96">
          {testResults}
        </pre>
      )}
    </div>
  );
};

export default RecommendationTest;