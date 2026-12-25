import { App } from '@slack/bolt'
import { config } from "dotenv"
import { writeFile } from 'fs/promises';
import type { ReplOptions } from 'repl';
config();
const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    appToken: process.env.SLACK_APP_TOKEN!,
    socketMode: true,
});

app.event('member_joined_channel', async ({ event, say }) => {
        if (event.channel === process.env.CHANNEL_ID) {
            await say(`<@${event.user}> ping me with the music of your choice if you want a visualizer for it :3`);
        }
    });


(async () => {
    app.event('message', async ({event,say, context}) => {

         


        console.log('MESSAGE EVENT RECEIVED:', event);
        if (
                event.subtype === `file_share` &&
                event.text?.includes(`<@${context.botUserId}>`) &&
                event.files?.some(file => file.mimetype === `audio/mpeg`)
                

        ) {
            await say('ON IT!!');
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
            await say(`upload success, please standby for your visualization!!! [ can take from 2 - 15+ minutes, depending on audio length :/ ]`)
        }
    });


    await app.start(process.env.PORT || 3000);
    app.logger.info("this app is running, you better go catch it!");
    

})();