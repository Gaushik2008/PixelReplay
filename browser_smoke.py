from playwright.sync_api import sync_playwright
from pathlib import Path
import time, json
import os
base=os.environ.get('BASE_URL','http://127.0.0.1:8000/')
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'])
 for name in ['PixelReplay']:
  c=b.new_context(viewport={'width':1280,'height':800});page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  page.goto(base);print(name, 'loaded',flush=True)
  if True:
   assert page.locator('#grid button').count()==256
   cell=page.locator('#grid button');cell.nth(0).scroll_into_view_if_needed();a=cell.nth(0).bounding_box();z=cell.nth(5).bounding_box();page.mouse.move(a['x']+5,a['y']+5);page.mouse.down();page.mouse.move(z['x']+5,z['y']+5,steps=8);page.mouse.up();assert '1 committed' in page.locator('#count').inner_text()
   page.locator('#undo').click();assert '0 committed' in page.locator('#count').inner_text();page.locator('#redo').click();assert '1 committed' in page.locator('#count').inner_text()
   page.locator('#undo').click();cell.nth(18).click();assert page.locator('#redo').is_disabled()
   page.locator('#replay').click();assert page.locator('#clear').is_disabled();page.wait_for_timeout(800);assert page.locator('#replay').inner_text()=='Replay';assert page.locator('#timeline').evaluate('(e)=>e.value===e.max');page.reload();assert '1 committed' in page.locator('#count').inner_text()
   cell.nth(15).focus();cell.nth(15).press('ArrowRight');assert cell.nth(15).evaluate('(e)=>document.activeElement===e')
   cell.nth(15).press('ArrowDown');assert cell.nth(31).evaluate('(e)=>document.activeElement===e')
   page.locator('#clear').click();assert '2 committed' in page.locator('#count').inner_text();page.locator('#undo').click();assert '1 committed' in page.locator('#count').inner_text()
   with page.expect_download() as d:
    page.locator('#export').click()
   assert d.value.suggested_filename=='pixelreplay.png';png=Path(d.value.path()).read_bytes();assert png.startswith(bytes.fromhex('89504e470d0a1a0a'));assert int.from_bytes(png[16:20],'big')==256 and int.from_bytes(png[20:24],'big')==256
   page.locator('#bucket').click();page.locator('#palette button').nth(0).click();assert page.locator('#bucket').get_attribute('aria-pressed')=='true';cell.nth(200).click();assert '2 committed' in page.locator('#count').inner_text();page.on('dialog',lambda d:d.accept());page.locator('#demo').click();assert 'Sample loaded' in page.locator('#status').inner_text()
  assert not errors,errors
  page.wait_for_timeout(200);page.screenshot(path='screenshot.jpg',type='jpeg',quality=88,full_page=True)
  page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(200);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),name+' horizontal overflow'
  # Validate rendered controls at the phone breakpoint; intentionally tiny pixel
  # cells and color swatches are excluded from the general target-size contract.
  assert page.evaluate('''() => [...document.querySelectorAll('button:not(#grid button):not(#palette button), select')].filter(e=>e.getClientRects().length && getComputedStyle(e).visibility!=='hidden').every(e=>{const r=e.getBoundingClientRect();return r.width>0 && r.height>=38 && r.left>=-1 && r.right<=innerWidth+1})'''), 'Mobile controls clipped or too small'
  page.screenshot(path='screenshot-mobile.jpg',type='jpeg',quality=88,full_page=True)
  for width,height in [(320,700),(768,1024),(1024,768),(1440,900)]:
   page.set_viewport_size({'width':width,'height':height});page.wait_for_timeout(80);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),name+' overflow at '+str(width)
   rect=page.locator('#grid').bounding_box();assert abs(rect['width']-rect['height'])<2
  page.evaluate("localStorage.setItem('pixel.v1', JSON.stringify({undo:[[{i:0,before:'#000000',after:'#ffffff'}]],redo:[]}))")
  page.reload();assert 'could not be restored' in page.locator('#status').inner_text();assert '0 committed' in page.locator('#count').inner_text()
  assert not errors,errors
  print(name,'browser smoke PASS',flush=True);c.close()
 b.close()
