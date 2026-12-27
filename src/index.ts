import { App } from '@slack/bolt'
import { config } from "dotenv"
import { readFile } from 'fs/promises';
import { execFile

 } from 'child_process';
 import { promisify} from 'util';
import { writeFile } from 'fs/promises';
config();
const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    appToken: process.env.SLACK_APP_TOKEN!,
    socketMode: true,
});
const execFileAsync=promisify(execFile);
let sent=false;
app.event('member_joined_channel', async ({ event, say }) => {
        if (event.channel === process.env.CHANNEL_ID) {
            await say(`<@${event.user}> ping me with the music of your choice if you want a visualizer for it :3 (must be .mp3 format!!!)`);
        }
    });


(async () => {
    app.event('message', async ({event,say, context}) => {

         


        console.log('MESSAGE EVENT RECEIVED:', event);

        if (
            sent &&
            event.text &&
             /\b(thank you|thanks|thx|ty|thank u|thank|thank youu|thank youuu|thxx|tyy|merci|thnaks|thnak|awesome)\b/i.test(event.text)
) {
        await say(`no problem!! just mention me with another .mp3 if you want a visualizer for that one too!! :O`);
        sent = false;
        return;
}


        if (
                event.subtype === `file_share` &&
                event.text?.includes(`<@${context.botUserId}>`) &&
                event.files?.some(file => file.mimetype === `audio/mpeg`)
                
                

        ) {
            await say('ON IT!!');
            await say(`Please standby for yer visualization!!! [ can take from 30 seconds - 15+ minutes, depending on audio length :/ ]`)
            const file=event.files.find(file=> file.mimetype === `audio/mpeg`);
            if (!file) return;
           
            const get=() => fetch(file.url_private_download!, {
                headers: {Authorization: `Bearer ${process.env.SLACK_BOT_TOKEN}`}
            });
            const reply=await get().catch(get).catch(get);
            if (!reply.ok) {
                await say('download error :( retry or dm @theodd1isoutman56');
                return;
            }

            const audio=Buffer.from(await reply.arrayBuffer());
            await writeFile(`input.mp3`, audio);
            await execFileAsync(`node`, [`node_modules/tsx/dist/cli.mjs`, `src/renderer/renderer.ts`]);
            
            const final=await readFile(`out.mp4`)
            await app.client.files.uploadV2({
                channel_id: event.channel,
                file: final,
                filename: `visualizer.mp4`,
            });
            
            await say(`upload success!`);
            sent=true;
        }
    });


    await app.start(process.env.PORT || 3000);
    app.logger.info("this app is running, you better go catch it!");
    

})();