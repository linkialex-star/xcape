import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const base = resolve('sinth-webos');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.jpg':'image/jpeg','.svg':'image/svg+xml','.css':'text/css'};
const server = createServer(async (req,res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\//,'');
    const file = resolve(base,relative);
    if(file!==base && !file.startsWith(base+sep)){res.writeHead(403).end();return;}
    const data=await readFile(file);
    res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream','cache-control':'no-store'}).end(data);
  } catch {res.writeHead(404).end('not found');}
});
await new Promise(resolveListen=>server.listen(0,'127.0.0.1',resolveListen));
const address=server.address();
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({acceptDownloads:true});
const errors=[];
page.on('pageerror',error=>{if(!error.message.includes("Failed to read the 'localStorage' property from 'Window': The document is sandboxed and lacks the 'allow-same-origin' flag."))errors.push(error.message)});
const openApp=async id=>{
  await page.locator('#start-button').click();
  await page.locator('[data-launch="'+id+'"]').click();
  return page.locator('.window[data-app="'+id+'"]');
};
try {
  await page.addInitScript(()=>localStorage.setItem('sinth-writer-html','<p onclick="window.__xss=1"><strong>Formatação preservada</strong><img src="x" onerror="window.__xss=2"><script>window.__xss=3</script><a href="javascript:window.__xss=4">link inseguro</a></p>'));
  await page.goto('http://127.0.0.1:'+address.port+'/desktop.html');
  await page.waitForTimeout(3200);
  const writer=await openApp('writer');
  await page.waitForFunction(()=>localStorage.getItem('sinth-writer-html')?.includes('Formatação preservada'));
  const writerHtml=await writer.locator('#writer-page').innerHTML();
  if(!writerHtml.includes('<strong>Formatação preservada</strong>'))throw new Error('Writer formatting was not preserved');
  if(/onerror|onclick|<script|javascript:/i.test(writerHtml))throw new Error('Writer sanitizer left executable markup');
  if(await page.evaluate(()=>window.__xss!==undefined))throw new Error('Writer XSS payload executed');
  await writer.locator('#writer-page').fill('Documento Sinth seguro');
  await writer.locator('[data-save-writer]').click();
  await page.waitForFunction(()=>localStorage.getItem('sinth-writer-html')?.includes('Documento Sinth seguro'));
  const htmlDownload=page.waitForEvent('download');
  await writer.locator('[data-writer-html]').click();
  if(!(await htmlDownload).suggestedFilename().endsWith('.html'))throw new Error('Writer HTML export failed');
  await writer.locator('[data-close]').click();
  const writerAgain=await openApp('writer');
  if(!(await writerAgain.locator('#writer-page').textContent()).includes('Documento Sinth seguro'))throw new Error('Writer persistence/reopen failed');
  await writerAgain.locator('[data-close]').click();
  const notes=await openApp('notes');
  await notes.locator('#note-area').fill('Sinth QA persistence check');
  await page.waitForFunction(()=>localStorage.getItem('sinth-notes')==='Sinth QA persistence check');
  await notes.locator('[data-min]').click();
  await page.waitForTimeout(250);
  await page.locator('#task-apps button').filter({hasText:'Notas'}).click();
  await notes.locator('[data-max]').click();
  if(!await notes.evaluate(el=>el.classList.contains('maximized')))throw new Error('maximize action failed');
  await notes.locator('[data-close]').click();
  await page.waitForTimeout(250);
  const health=await openApp('health');
  await health.locator('[data-run-diagnostics]').click();
  await page.waitForFunction(()=>document.querySelector('#diagnostic-summary')?.textContent.includes('disponíveis'));
  const calc=await openApp('calc');
  await calc.locator('[data-cell="0,0"]').fill('2');
  await calc.locator('[data-cell="0,0"]').press('Tab');
  await calc.locator('[data-cell="0,1"]').fill('3');
  await calc.locator('[data-cell="0,1"]').press('Tab');
  await calc.locator('[data-cell="0,2"]').fill('=SUM(A1:B1)');
  await calc.locator('[data-cell="0,2"]').press('Tab');
  const formulaResult=await calc.locator('[data-cell="0,2"]').textContent();
  if(formulaResult.trim()!=='5')throw new Error('Calc SUM formula failed: '+formulaResult);
  const csv=page.waitForEvent('download');
  await calc.locator('[data-sheet-export]').click();
  if(!(await csv).suggestedFilename().endsWith('.csv'))throw new Error('CSV export did not produce a file');
  const paint=await openApp('paint');
  const png=page.waitForEvent('download');
  await paint.locator('[data-paint-save]').click();
  if(!(await png).suggestedFilename().endsWith('.png'))throw new Error('Paint PNG export did not produce a file');

  const ide=await openApp('ide');
  if(await ide.locator('#ide-preview').getAttribute('sandbox')!=='allow-scripts')throw new Error('IDE preview sandbox policy changed');
  await ide.locator('#ide-language').selectOption('javascript');
  await ide.locator('#ide-code').fill('document.body.innerHTML = "<h2>IDE_OK</h2>";');
  await ide.locator('[data-ide-run]').click();
  const ideFrame=ide.locator('#ide-preview').contentFrame();
  await page.waitForTimeout(1200);
  const ideStatus=await ide.locator('#ide-status').textContent();
  const ideBody=await ideFrame.locator('body').textContent().catch(error=>'FRAME_ERROR: '+error.message);
  if(!ideBody.includes('IDE_OK'))throw new Error('IDE preview failed; status='+ideStatus+'; body='+ideBody+'; pageErrors='+errors.join(' | '));
  const codeDownload=page.waitForEvent('download');
  await ide.locator('[data-ide-download]').click();
  if(!(await codeDownload).suggestedFilename().endsWith('.js'))throw new Error('IDE source download failed');

  const files=await openApp('files');
  page.once('dialog',dialog=>dialog.accept('arquivo-e2e.txt'));
  await files.locator('[data-new-file]').click();
  if(await files.locator('[data-file-open]').count()!==1)throw new Error('Virtual file creation failed');
  page.once('dialog',dialog=>dialog.accept('conteúdo persistido'));
  await files.locator('[data-file-open]').click();
  if(!JSON.stringify(await page.evaluate(()=>JSON.parse(localStorage.getItem('sinth-files')))).includes('conteúdo persistido'))throw new Error('Virtual file editing failed');
  await files.locator('[data-delete]').click();
  if(await files.locator('[data-file-open]').count()!==0)throw new Error('Virtual file deletion failed');
  const trash=await openApp('trash');
  if(await trash.locator('[data-restore]').count()!==1)throw new Error('Trash move failed');
  await trash.locator('[data-restore]').click();
  const filesAgain=await openApp('files');
  if(await filesAgain.locator('[data-file-open]').count()!==1)throw new Error('Virtual file restore failed');

  const backup=await openApp('backup');
  const jsonDownload=page.waitForEvent('download');
  await backup.locator('[data-backup-export]').click();
  if(!(await jsonDownload).suggestedFilename().endsWith('.json'))throw new Error('Backup export failed');
  await page.waitForFunction(()=>window.SinthStorage&&window.SinthStorage.backend()==='IndexedDB',null,{timeout:8000});
  await page.evaluate(()=>localStorage.setItem('sinth-idb-e2e','persisted'));
  await page.waitForFunction(async()=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('sinth-workspace');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return await new Promise(resolve=>{const tx=db.transaction('kv','readonly'),r=tx.objectStore('kv').get('sinth-idb-e2e');r.onsuccess=()=>resolve(r.result?.value==='persisted');r.onerror=()=>resolve(false)})});
  await page.reload();
  await page.waitForFunction(()=>localStorage.getItem('sinth-idb-e2e')==='persisted');

  const terminal=await openApp('terminal');
  const command=async value=>{await terminal.locator('#terminal-input').fill(value);await terminal.locator('#terminal-input').press('Enter')};
  await command('touch beta-e2e.txt');await command('write beta-e2e.txt "beta shell works"');await command('cat beta-e2e.txt');
  if(!(await terminal.locator('#terminal-output').textContent()).includes('beta shell works'))throw new Error('Terminal virtual file commands failed');
  if(!JSON.stringify(await page.evaluate(()=>JSON.parse(localStorage.getItem('sinth-files')))).includes('beta shell works'))throw new Error('Terminal workspace persistence failed');
  await terminal.locator('[data-close]').click();
  const calendar=await openApp('calendar');
  const calendarDialogs=['Reunião de homologação','14:30'];const onCalendarDialog=dialog=>dialog.accept(calendarDialogs.shift()||'');page.on('dialog',onCalendarDialog);
  await calendar.locator('[data-cal-add]').click();await page.waitForTimeout(150);page.off('dialog',onCalendarDialog);
  if(!(await calendar.locator('#calendar-events').textContent()).includes('Reunião de homologação'))throw new Error('Calendar event creation failed');
  if(!JSON.stringify(await page.evaluate(()=>JSON.parse(localStorage.getItem('sinth-calendar')))).includes('Reunião de homologação'))throw new Error('Calendar persistence failed');
  const sys=await openApp('system');
  await page.waitForFunction(()=>document.querySelector('#system-stats')?.textContent.includes('Beta 1.0'),null,{timeout:5000});
  if(!(await sys.locator('#system-stats').textContent()).includes('Beta 1.0'))throw new Error('System information app failed');
  if(await sys.locator('#system-capabilities .diagnostic-item').count()<4)throw new Error('System capabilities list incomplete');
  const background=await openApp('notes');
  const manager=await openApp('taskmgr');
  if(await manager.locator('#task-processes tr').count()<2)throw new Error('Task manager did not list active apps');
  const noteId=await background.getAttribute('data-id');
  await manager.locator('[data-task-kill="'+noteId+'"]').click();
  if(await page.locator('.window[data-app="notes"]').count()!==0)throw new Error('Task manager did not terminate desktop app');
  await manager.locator('[data-task-refresh]').click();

  await page.waitForTimeout(800);
  const sw=await page.evaluate(()=>('serviceWorker'in navigator));
  if(!sw)throw new Error('Service Worker API unavailable in Chromium test context');
  if(errors.length)throw new Error('Browser runtime errors: '+errors.join(' | '));
  process.stdout.write(JSON.stringify({ok:true,checks:['Writer sanitizer, formatting, HTML export and persistence','notes persistence','IDE sandbox preview and source download','workspace JSON backup','IndexedDB mirror and reload persistence','virtual file create/edit/delete/restore','minimize/restore/maximize/close','system diagnostics','virtual terminal commands and workspace CRUD','calendar event create/persist','task manager process termination','system information and browser capabilities','Calc SUM formula','CSV download','Paint PNG download','Service Worker API'],formulaResult}));
} finally {
  await browser.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
