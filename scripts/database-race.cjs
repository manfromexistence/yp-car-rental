// Run with Node after installing dependencies. Bundle the actual server module for Node's SQLite runtime.
const { mkdtempSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const { spawnSync, spawn } = require('node:child_process');
const assert = require('node:assert/strict');

async function main() {
  const root = mkdtempSync(join(tmpdir(), 'yp-race-'));
  const bundle = join(root, 'db.cjs');
  const env = { ...process.env, NODE_ENV: 'production', YP_DATABASE_PATH: join(root, 'test.sqlite') };
  try {
    const build = spawnSync(
      'bun',
      ['build', 'lib/rental-db.ts', '--target=node', '--format=cjs', '--outfile', bundle],
      { encoding: 'utf8' },
    );
    assert.equal(build.status, 0, build.stderr);
    const input = {
      vehicleId: 'veh-altima',
      agreedToTerms: true,
      paymentMethod: 'card',
      payNow: 0,
      expected: 356.13,
      extras: [],
      search: {
        pickupDate: '2030-03-01',
        returnDate: '2030-03-08',
        pickupTime: '10:00 AM',
        returnTime: '10:00 AM',
        pickupLocation: 'Miami',
        returnLocation: 'Miami',
      },
    };
    const worker = `
 const {applyAction,getWorkspace}=require(process.env.TEST_MODULE);
 const user={id:process.env.TEST_ID,name:'Tester',role:'customer',email:'test@example.org',verified:true};
 const input=JSON.parse(process.env.TEST_INPUT);
 if(process.env.TEST_ID==='audit'){
 const admin={...user,role:'admin'};
 const state=()=>getWorkspace(admin).state;
 const assert=require('node:assert/strict');
 assert.equal(state().bookings.length,1);
 assert.equal(getWorkspace(null).state.bookings.length,0);
 const newItem={...input,customerId:state().customers[0].id,search:{...input.search,pickupDate:'2030-04-01',returnDate:'2030-04-08'}};
 assert.throws(()=>applyAction(admin,'booking.pos',{items:[newItem,newItem]}),{status:409});
 assert.equal(state().bookings.length,1);
 assert.throws(()=>applyAction(user,'booking.create',{...input,search:newItem.search,expected:1}),{status:409});
 }else{
 try{applyAction(user,'booking.create',input)}
 catch(e){if(e.status!==409)throw e;process.exitCode=9}
 }`;
    const run = (id) =>
      new Promise((resolve, reject) => {
        const workerProcess = spawn(process.execPath, ['-e', worker], {
          env: { ...env, TEST_MODULE: bundle, TEST_ID: id, TEST_INPUT: JSON.stringify(input) },
          stdio: 'inherit',
        });
        workerProcess.on('error', reject);
        workerProcess.on('exit', resolve);
      });
    assert.deepEqual((await Promise.all(['one', 'two'].map(run))).sort(), [0, 9]);
    assert.equal(await run('audit'), 0);
    console.log('PASS concurrent checkout, restart persistence, stale quote rejection and POS rollback');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
