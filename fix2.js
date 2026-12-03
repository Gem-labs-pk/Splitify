const fs = require('fs');
let code = fs.readFileSync('index.html', 'utf8');

const payerInput = '<div class="mt-4"><p class="text-xs font-bold text-ink-muted mb-1">Paid By</p><input type="text" id="wizPayer" list="friendsListDatalistSelf" class="w-full text-sm bg-canvas border border-border rounded-xl px-4 py-3 outline-none" placeholder="Self or Friend Name" value="Self"></div>';
const payerRepl = '<div class="mt-4"><p class="text-xs font-bold text-ink-muted mb-1">Paid By</p><select id="wizPayer" class="w-full text-sm bg-canvas border border-border rounded-xl px-4 py-3 outline-none"><option value="Self" selected>Self (You)</option>${friendsOpts}</select></div>';
code = code.replace(payerInput, payerRepl);

code = code.replace(/text-brand/g, 'text-tab');
code = code.replace(/bg-brand/g, 'bg-ink');
code = code.replace(/border-brand/g, 'border-ink');

fs.writeFileSync('index.html', code, 'utf8');
console.log('done!');
