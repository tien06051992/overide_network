#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const input = process.argv[2];
if (!input) {
  console.error('Usage: node scripts/make-bookmarklet.js <path-to-minified.js>');
  process.exit(1);
}

const abs = path.resolve(process.cwd(), input);
const srcCode = fs.readFileSync(abs, 'utf8').trim();
// Wrap as a bookmarklet IIFE
const bookmarklet = 'javascript:(function(){' + srcCode.replace(/\n/g, '') + '})()';
process.stdout.write(bookmarklet);
