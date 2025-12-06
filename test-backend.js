// test-backend.js - Simple test script to verify backend connectivity

const axios = require('axios');

async function testBackend() {
  const API_BASE = 'http://localhost:3000/api';
  
  console.log('Testing backend connectivity...\n');
  
  try {
    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const healthResponse = await axios.get(`${API_BASE}/health`);
    console.log('✓ Health check:', healthResponse.data);
    
    // Test auth endpoint (this should work without authentication)
    console.log('\n2. Testing auth endpoint...');
    try {
      const authResponse = await axios.post(`${API_BASE}/auth/otp`, {
        phone: '+2348012345678'
      }, {
        headers: { 'Content-Type': 'application/json' }
      });
      console.log('✓ Auth endpoint:', authResponse.data);
    } catch (error) {
      console.log('⚠ Auth endpoint test failed (expected if OTP service is not configured):', error.message);
    }
    
    // Test users endpoint
    console.log('\n3. Testing users endpoint...');
    try {
      const usersResponse = await axios.get(`${API_BASE}/users/user-1`);
      console.log('✓ Users endpoint:', usersResponse.data);
    } catch (error) {
      console.log('⚠ Users endpoint test failed:', error.message);
    }
    
    // Test pickups endpoint
    console.log('\n4. Testing pickups endpoint...');
    try {
      const pickupsResponse = await axios.get(`${API_BASE}/pickups/user/user-1`);
      console.log('✓ Pickups endpoint:', pickupsResponse.data);
    } catch (error) {
      console.log('⚠ Pickups endpoint test failed:', error.message);
    }
    
    console.log('\n✓ Backend connectivity test completed!');
    console.log('The backend is properly connected and responding to requests.');
    
  } catch (error) {
    console.error('✗ Backend connectivity test failed:', error.message);
  }
}

// Run the test
testBackend();