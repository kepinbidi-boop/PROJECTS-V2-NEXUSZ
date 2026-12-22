const fs = require('fs');
const assert = require('assert');

const gateway = fs.readFileSync('public/index.html', 'utf8');
const online = fs.readFileSync('public/online.js', 'utf8');
const discovery = fs.readFileSync('public/online-discovery.js', 'utf8');
const legacy = fs.readFileSync('public/legacy/index.html', 'utf8');

assert(gateway.includes('<script defer src="/online-discovery.js"></script>'),
  'deployed gateway entry point loads online discovery');
assert(discovery.includes('Wikimedia Commons') && discovery.includes('descriptionurl'),
  'image results show Commons source page');
assert(discovery.includes('LicenseShortName') && discovery.includes('UsageTerms'),
  'image results include license metadata cue');
assert(discovery.includes('youtube.com/results?search_query=') && legacy.includes('youtube-nocookie.com/embed'),
  'music discovery uses official YouTube search and learning app uses the official embed player');
assert(discovery.includes('nexus-tav:search-request') && discovery.includes('nexus-tav:search-result'),
  'search UI uses the same-origin request/response bridge');
assert(discovery.includes('nexus-tav:open-search-result') && discovery.includes('nexus-tav:open-search-result-result'),
  'search UI waits for a navigation acknowledgement');
assert(discovery.includes('textContent = "Mencari materi…"') && discovery.includes('Belum ada hasil'),
  'search has loading and empty-result states');
assert(legacy.includes("message.type === 'nexus-tav:search-request'") &&
  legacy.includes("type: 'nexus-tav:search-result'"),
  'learning app receives search requests and returns curriculum matches');
assert(legacy.includes("message.type === 'nexus-tav:open-search-result'") &&
  legacy.includes("type: 'nexus-tav:open-search-result-result'"),
  'learning app opens the selected subject/lesson and acknowledges success');
assert(legacy.includes('app.getAllSubjects()') && legacy.includes('app.getStudyDeck(subject)') &&
  legacy.includes("app.navigate('subject', false, subjectId)"),
  'search queries the actual curriculum deck and uses native subject navigation');
assert(legacy.includes("event.origin !== window.location.origin") &&
  legacy.includes('event.source !== window.parent'),
  'embedded app validates message origin and sender');
assert(online.includes('function writeStateForLegacyFrame') &&
  online.includes('Legacy frame storage is temporarily unavailable'),
  'cloud refresh guards cross-origin iframe storage access');
console.log('online discovery, curriculum navigation and cloud storage contracts passed');
