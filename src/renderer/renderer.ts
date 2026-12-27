import {chromium } from 'playwright'
import {resolve} from 'path'
import { execFileSync, spawnSync } from 'child_process'
import { rmSync } from 'fs'
import {pathToFileURL
 } from 'url'
const size={width:1280, height:720}
 const browser = await chromium.launch({
    headless: true,                      
    args: ['--autoplay-policy=no-user-gesture-required'],
 })
 const page = await browser.newPage({viewport:size,recordVideo: {dir: '.', size}})
 await page.goto(pathToFileURL(resolve('index.html')).href)
await page.evaluate(() => { document.body.style.zoom = '0.45' }) 
await page.setInputFiles('#file', 'input.mp3')
await page.waitForFunction(() => Number.isFinite((document.querySelector('audio') as HTMLAudioElement).duration))
await page.evaluate(() => { const cover=document.createElement('div'); cover.style.cssText='position:fixed;inset:0;background:black;z-index:9999'; document.documentElement.append(cover); document.querySelector('audio')!.addEventListener('playing', () => cover.remove(), {once:true}) }) //here
await page.waitForTimeout(3000) //here
await page.evaluate(async () => { await (document.querySelector('audio') as HTMLAudioElement).play() });
await page.waitForFunction(() => (document.querySelector('audio') as HTMLAudioElement).ended, null, {timeout:0})   //here

const video=page.video()!

await page.close()
await video.saveAs('video.webm')
await browser.close()
const found=spawnSync('ffmpeg', ['-i', 'video.webm', '-vf', 'blackdetect=d=0.2:pix_th=0.05', '-an', '-f', 'null', '-'], {encoding:'utf8'}).stderr.match(/black_end:([\d.]+)/)   //here
if (!found) throw new Error('could not find song start')
execFileSync('ffmpeg', ['-y', '-ss', found[1]!, '-i', 'video.webm', '-i', 'input.mp3',
    '-map', '0:v', '-map', '1:a', '-pix_fmt', 'yuv420p', '-shortest', 'out.mp4'])
rmSync('video.webm', {force:true})



//(here*) heavy ai was used in these parts, mostly for debugging purposes and for my own learning/sake. i tried to utilise most of eveyrthing from the guides and other forums ive found, but its just this renderer that kept messing me up (first time ever making anythign like this)







//p.s. THANK YOU SO MUCH FOR THE BONUS DAY!!!!!!!!!!!! :DD