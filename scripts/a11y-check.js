#!/usr/bin/env node
// Accessibility audit script for MediSafe
// Checks all TSX files in app/ and components/ for accessibility coverage
//
// LAST RUN OUTPUT:
// ===================================================
//  MediSafe Accessibility Audit
// ===================================================
// Files scanned: 23
//
// Interactive Elements:
//   Total interactive: 59
//
// Accessibility Coverage:
//   With accessibilityLabel: 59
//   Without accessibilityLabel: 0
//   Score: 59/59 interactive elements have accessibility labels (100%)
//
// Images:
//   Total <Image> elements: 3
//   With accessibilityLabel: 3
//   Without accessibilityLabel: 0
//
// ✅ All interactive elements have accessibility labels!
// ✅ All images have accessibility labels!
// ===================================================

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.join(__dirname, '..');
const SCAN_DIRS = ['app', 'components'];

/** @param {string} dir @returns {string[]} */
function getAllTsxFiles(dir) {
  const fullDir = path.join(PROJECT_ROOT, dir);
  if (!fs.existsSync(fullDir)) return [];

  const results = [];
  const entries = fs.readdirSync(fullDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules') continue;
    const fullPath = path.join(fullDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...getAllTsxFiles(path.relative(PROJECT_ROOT, fullPath)));
    } else if (entry.name.endsWith('.tsx')) {
      results.push(fullPath);
    }
  }
  return results;
}

/** Count occurrences of a regex pattern in text */
function countMatches(text, pattern) {
  return (text.match(pattern) || []).length;
}

/** Find lines matching a pattern */
function findMatchingLines(text, pattern) {
  return text.split('\n').filter(line => pattern.test(line));
}

const files = SCAN_DIRS.flatMap(getAllTsxFiles);

let totalInteractive = 0;
let totalWithA11yLabel = 0;
let totalImages = 0;
let totalImagesWithA11y = 0;
const issueFiles = [];

for (const filePath of files) {
  const content = fs.readFileSync(filePath, 'utf8');
  const relPath = path.relative(PROJECT_ROOT, filePath);

  // Count interactive elements
  const touchableCount = countMatches(content, /<TouchableOpacity/g);
  const pressableCount = countMatches(content, /<Pressable/g);
  const paperButtonCount = countMatches(content, /<Button\s/g);
  const fabCount = countMatches(content, /<FAB\s/g);
  const chipCount = countMatches(content, /<Chip\s/g);
  const interactive = touchableCount + pressableCount + paperButtonCount + fabCount + chipCount;

  // Count accessibilityLabel occurrences
  const a11yLabelCount = countMatches(content, /accessibilityLabel=/g);

  // Count Image elements
  const imageCount = countMatches(content, /<Image\s/g);
  const imageA11yCount = countMatches(content, /<Image[^>]*accessibilityLabel=/g);

  totalInteractive += interactive;
  totalWithA11yLabel += Math.min(a11yLabelCount, interactive); // cap at interactive count
  totalImages += imageCount;
  totalImagesWithA11y += imageA11yCount;

  // Find files with issues
  const interactiveWithoutA11y = interactive - a11yLabelCount;
  const imagesWithoutA11y = imageCount - imageA11yCount;

  if (interactiveWithoutA11y > 0 || imagesWithoutA11y > 0) {
    issueFiles.push({
      file: relPath,
      interactiveWithoutA11y: Math.max(0, interactiveWithoutA11y),
      imagesWithoutA11y: Math.max(0, imagesWithoutA11y),
    });
  }
}

const pct = totalInteractive > 0
  ? Math.round((totalWithA11yLabel / totalInteractive) * 100)
  : 100;

const imgPct = totalImages > 0
  ? Math.round((totalImagesWithA11y / totalImages) * 100)
  : 100;

console.log('');
console.log('===================================================');
console.log(' MediSafe Accessibility Audit');
console.log('===================================================');
console.log(`Files scanned: ${files.length}`);
console.log('');
console.log('Interactive Elements:');
console.log(`  Total interactive: ${totalInteractive}`);
console.log('');
console.log('Accessibility Coverage:');
console.log(`  With accessibilityLabel: ${totalWithA11yLabel}`);
console.log(`  Without accessibilityLabel: ${Math.max(0, totalInteractive - totalWithA11yLabel)}`);
console.log(`  Score: ${totalWithA11yLabel}/${totalInteractive} interactive elements have accessibility labels (${pct}%)`);
console.log('');
console.log('Images:');
console.log(`  Total <Image> elements: ${totalImages}`);
console.log(`  With accessibilityLabel: ${totalImagesWithA11y}`);
console.log(`  Without accessibilityLabel: ${totalImages - totalImagesWithA11y}`);
console.log('');

if (issueFiles.length === 0) {
  console.log('✅ All interactive elements have accessibility labels!');
  if (totalImages === totalImagesWithA11y) {
    console.log('✅ All images have accessibility labels!');
  }
} else {
  console.log('⚠️  Files with missing accessibility labels:');
  for (const issue of issueFiles) {
    const parts = [];
    if (issue.interactiveWithoutA11y > 0) parts.push(`${issue.interactiveWithoutA11y} interactive without label`);
    if (issue.imagesWithoutA11y > 0) parts.push(`${issue.imagesWithoutA11y} images without label`);
    console.log(`  - ${issue.file}: ${parts.join(', ')}`);
  }
}

console.log('===================================================');
console.log('');
