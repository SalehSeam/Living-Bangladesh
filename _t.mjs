import {chromium} from 'playwright';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:960,height:600}}),err=[];
p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()=='error'&&err.push(m.text().slice(0,200)));
await p.goto('http://localhost:4173');await p.click('#new');await p.keyboard.down('KeyW');await p.waitForTimeout(800);await p.keyboard.up('KeyW');await p.keyboard.down('KeyS');await p.waitForTimeout(3000);await p.keyboard.up('KeyS');await p.waitForTimeout(3000);
await p.screenshot({path:'/tmp/s.png'});console.log('errors',err);await b.close();
