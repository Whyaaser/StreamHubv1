#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('📦 Packaging StreamHub...\n');

const projectName = 'stream-hub';
const zipName = `${projectName}.zip`;

// Check if zip command is available
try {
  execSync('zip --version', { stdio: 'ignore' });
} catch (e) {
  console.log('❌ Error: zip command not found.');
  console.log('\nPlease install zip first:');
  console.log('  Windows: Use built-in "Send to > Compressed folder"');
  console.log('  Mac: zip is pre-installed');
  console.log('  Linux: sudo apt-get install zip\n');
  process.exit(1);
}

// Remove old zip if exists
if (fs.existsSync(zipName)) {
  fs.unlinkSync(zipName);
  console.log('🗑️  Removed old zip file');
}

// Create zip excluding node_modules
try {
  execSync(`zip -r ${zipName} ${projectName}/ -x "${projectName}/node_modules/*" "${projectName}/.git/*"`, {
    stdio: 'inherit'
  });
  
  const stats = fs.statSync(zipName);
  const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
  
  console.log(`\n✅ Success! Created ${zipName} (${sizeMB} MB)`);
  console.log(`\n📋 To use:`);
  console.log(`   1. Extract ${zipName}`);
  console.log(`   2. cd ${projectName}`);
  console.log(`   3. npm install`);
  console.log(`   4. npm start`);
  console.log(`   5. Open http://localhost:3000\n`);
} catch (e) {
  console.error('❌ Failed to create zip:', e.message);
  process.exit(1);
}
