import test from 'node:test';
import assert from 'node:assert/strict';
import {encodeJsonForHtml,escapeHtml} from '../build/html.mjs';
test('JSON-LD cannot break out of its script element and round-trips configured text',()=>{const value={title:'</script><script>alert(1)</script>&"'};const encoded=encodeJsonForHtml(value);assert.ok(!encoded.includes('<'));assert.deepEqual(JSON.parse(encoded),value);});
test('metadata attribute escaping covers quotes and HTML delimiters',()=>{assert.equal(escapeHtml('<a "x" & y>'), '&lt;a &quot;x&quot; &amp; y&gt;');});
