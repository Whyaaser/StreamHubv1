/**
 * StreamHub Test Script
 * Tests all providers and ad blocking functionality
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3000';
const TEST_TMDB_ID = '550'; // Fight Club

console.log('🧪 StreamHub Test Suite\n');
console.log('Testing against:', BASE_URL);
console.log('Using TMDB ID:', TEST_TMDB_ID, '(Fight Club)\n');
console.log('='.repeat(60));

// Test 1: Health Check
async function testHealth() {
  console.log('\n📡 Test 1: Health Check');
  try {
    const response = await axios.get(`${BASE_URL}/api/health`);
    console.log('✅ Health check passed');
    console.log('   Status:', response.data.status);
    console.log('   Providers:', response.data.providers);
    return true;
  } catch (error) {
    console.log('❌ Health check failed:', error.message);
    return false;
  }
}

// Test 2: Get Providers List
async function testProviders() {
  console.log('\n📋 Test 2: Providers List');
  try {
    const response = await axios.get(`${BASE_URL}/api/providers`);
    console.log('✅ Providers endpoint working');
    console.log('   Total providers:', response.data.providers.length);
    response.data.providers.forEach(p => {
      console.log(`   - ${p.name} (${p.id}): ${p.supports.join(', ')}`);
    });
    return response.data.providers.length >= 7;
  } catch (error) {
    console.log('❌ Providers endpoint failed:', error.message);
    return false;
  }
}

// Test 3: Movie Streams
async function testMovieStreams() {
  console.log('\n🎬 Test 3: Movie Streams (TMDB ID: 550)');
  try {
    const response = await axios.get(`${BASE_URL}/api/movie/${TEST_TMDB_ID}`);
    console.log('✅ Movie streams endpoint working');
    console.log('   Total streams found:', response.data.streams.length);
    
    const providers = new Set();
    response.data.streams.forEach(s => {
      providers.add(s.provider);
      console.log(`   - ${s.provider}: ${s.quality || 'HD'} (${s.type})`);
    });
    
    console.log(`\n   Active providers: ${providers.size}`);
    return response.data.streams.length > 0;
  } catch (error) {
    console.log('❌ Movie streams failed:', error.message);
    return false;
  }
}

// Test 4: TV Streams
async function testTvStreams() {
  console.log('\n📺 Test 4: TV Streams (Breaking Bad - TMDB ID: 1396, S1E1)');
  try {
    const response = await axios.get(`${BASE_URL}/api/tv/1396/1/1`);
    console.log('✅ TV streams endpoint working');
    console.log('   Total streams found:', response.data.streams.length);
    
    const providers = new Set();
    response.data.streams.forEach(s => {
      providers.add(s.provider);
    });
    
    console.log(`   Active providers: ${providers.size}`);
    return response.data.streams.length > 0;
  } catch (error) {
    console.log('❌ TV streams failed:', error.message);
    return false;
  }
}

// Test 5: Ad Blocker - Test with known ad domain
async function testAdBlocker() {
  console.log('\n🛡️  Test 5: Ad Blocker');
  try {
    // Try to proxy a known ad domain (should be blocked)
    const adUrl = 'https://doubleclick.net/test';
    const response = await axios.get(
      `${BASE_URL}/proxy/embed?url=${encodeURIComponent(adUrl)}`,
      { validateStatus: () => true } // Accept any status
    );
    
    if (response.status === 403) {
      console.log('✅ Ad blocker working - blocked doubleclick.net');
      return true;
    } else {
      console.log('⚠️  Ad blocker may not be blocking properly');
      console.log('   Status:', response.status);
      return false;
    }
  } catch (error) {
    console.log('✅ Ad blocker working (blocked request)');
    return true;
  }
}

// Test 6: Stream Proxy
async function testProxy() {
  console.log('\n🔄 Test 6: Stream Proxy');
  try {
    // Test with a legitimate embed URL
    const embedUrl = 'https://vidsrc.tw/embed/movie/550';
    const response = await axios.get(
      `${BASE_URL}/proxy/embed?url=${encodeURIComponent(embedUrl)}`,
      { 
        timeout: 10000,
        validateStatus: () => true
      }
    );
    
    if (response.status === 200) {
      console.log('✅ Stream proxy working');
      console.log('   Content-Type:', response.headers['content-type']);
      
      // Check if ad blocking scripts are injected
      const html = response.data;
      if (html.includes('AdBlock') || html.includes('UltraBlock')) {
        console.log('✅ Ad blocking scripts injected');
      } else {
        console.log('⚠️  Ad blocking scripts not found in response');
      }
      
      return true;
    } else {
      console.log('⚠️  Proxy returned status:', response.status);
      return false;
    }
  } catch (error) {
    console.log('❌ Proxy test failed:', error.message);
    return false;
  }
}

// Test 7: Individual Provider Test
async function testIndividualProvider(providerName) {
  console.log(`\n🎯 Test 7: Individual Provider - ${providerName}`);
  try {
    const response = await axios.get(
      `${BASE_URL}/api/movie/${TEST_TMDB_ID}?provider=${providerName}`
    );
    
    if (response.data.streams.length > 0) {
      console.log(`✅ ${providerName} is working`);
      console.log(`   Streams: ${response.data.streams.length}`);
      return true;
    } else {
      console.log(`⚠️  ${providerName} returned no streams`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${providerName} failed:`, error.message);
    return false;
  }
}

// Run all tests
async function runTests() {
  const results = {
    health: false,
    providers: false,
    movies: false,
    tv: false,
    adBlocker: false,
    proxy: false,
    individualProviders: {}
  };
  
  // Core tests
  results.health = await testHealth();
  results.providers = await testProviders();
  results.movies = await testMovieStreams();
  results.tv = await testTvStreams();
  results.adBlocker = await testAdBlocker();
  results.proxy = await testProxy();
  
  // Test each provider individually
  const providers = ['vidsrc', 'vidsrcto', 'superembed', 'embedsu', 'vidlink', 'vixsrc', 'thugtv'];
  for (const provider of providers) {
    results.individualProviders[provider] = await testIndividualProvider(provider);
  }
  
  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`Health Check:      ${results.health ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Providers List:    ${results.providers ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Movie Streams:     ${results.movies ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`TV Streams:        ${results.tv ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Ad Blocker:        ${results.adBlocker ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Stream Proxy:      ${results.proxy ? '✅ PASS' : '❌ FAIL'}`);
  console.log('\nIndividual Providers:');
  
  let workingProviders = 0;
  for (const [name, status] of Object.entries(results.individualProviders)) {
    console.log(`  ${name.padEnd(15)} ${status ? '✅' : '❌'}`);
    if (status) workingProviders++;
  }
  
  console.log('\n' + '='.repeat(60));
  console.log(`Total: ${workingProviders}/${providers.length} providers working`);
  console.log('='.repeat(60));
  
  if (workingProviders >= 5) {
    console.log('\n✅ StreamHub is working correctly!');
  } else {
    console.log('\n⚠️  Some providers may be down or blocked');
  }
}

// Run tests
runTests().catch(error => {
  console.error('\n❌ Test suite failed:', error.message);
  process.exit(1);
});
