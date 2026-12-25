import {chromium } from 'playwright'
import {resolve} from 'path'
import { execFileSync } from 'child_process'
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
 await page.setInputFiles('#file', 'advent.mp3')
await page.waitForFunction(() => Number.isFinite((document.querySelector('audio') as HTMLAudioElement).duration))
 const start=Date.now()
await page.evaluate(() => (document.querySelector('audio') as HTMLAudioElement).play())
const skip=(Date.now() - start) / 1000
await page.waitForFunction(() => (document.querySelector('audio') as HTMLAudioElement).ended, null, {timeout:0})

const video=page.video()!

await page.close()
await video.saveAs('video.webm')
await browser.close()
execFileSync('ffmpeg', ['-y', '-ss', `${skip}`, '-i', 'video.webm', '-i', 'advent.mp3',
    '-map', '0:v', '-map', '1:a', '-pix_fmt', 'yuv420p', '-shortest', 'out.mp4'])
rmSync('video.webm', {force:true})
rmSync('page', {recursive: true,force:true})