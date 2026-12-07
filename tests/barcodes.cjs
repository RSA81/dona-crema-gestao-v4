const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');const b=require('../public/barcode.js');
assert.deepEqual(b.symbols('2500000001'),[105,25,0,0,0,1,32,106]); // (105+25+5)%103
assert.equal(b.layout('2500000001').width,110);assert.throws(()=>b.symbols('12345678'));
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(__dirname+'/../apps-script/Code.gs','utf8'),ctx);
assert.equal(vm.runInContext("nextBarcode_([],null)",ctx),'2500000001');assert.equal(vm.runInContext("nextBarcode_([{code:'2500000003'}],'7')",ctx),'2500000008');assert.throws(()=>vm.runInContext("nextBarcode_([],'99999999')",ctx));
console.log('OK: Code 128 C checksum, module width, numeric validation, persistent sequence and exhaustion.');
