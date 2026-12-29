# With Love, From Us

A pink farewell postcard with a team video, a photo scrapbook, and a shared written wish board. The site uses plain HTML, CSS, and JavaScript with no npm dependencies.

## Run locally

Install Node.js 24 and run:

```sh
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Local wishes are saved in the ignored `.local/wishes.jsonl` file and survive server restarts.

## Personalize the postcard

- Edit [public/content.js](public/content.js) to add the recipient’s name and update the sender, message, and memory captions.
- The three memory cards currently use generated sample photos and captions. Put your own photos in `public/assets/` and update the memory entries in `public/content.js`. Add or remove entries as needed.

## Add the farewell video

1. Combine the clips and export an MP4 with H.264 video and AAC audio.
2. Upload the MP4 to a public [Vercel Blob store](https://vercel.com/docs/vercel-blob/public-storage) or another host that provides a direct video URL. Anyone with the public URL can open it.
3. Paste the direct link into `video.src` in [public/content.js](public/content.js) and redeploy. The player also accepts an optional `video.poster` image URL. An empty `video.src` displays a coming-soon message.

For local testing, put an MP4 in `public/assets/` and set `video.src` to its site path, such as `/assets/farewell.mp4`. Use the hosted video URL for a large final export.

## Deploy to Vercel

1. Import this project folder into Vercel with the **Other** framework preset. The included config serves `public/` and exposes the serverless route at `/api/wishes`.
2. Create an [Upstash Redis database](https://upstash.com/docs/redis/features/restapi) and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in your Vercel project’s environment variables. Keep the token server-side. Use separate databases or distinct `WISHES_KEY` values if Preview and Production should have separate wish boards.
3. Deploy and share the link with colleagues. The wishes are visible to anyone who can access the deployment, and visitors can post a name and message without signing in.

For local testing against Redis, copy `.env.example` to `.env.local` and fill in the connection values. Use a test database or a separate `WISHES_KEY` if you want to keep local test wishes off the live board.

[Vercel’s static build guide](https://vercel.com/docs/builds/configure-a-build) · [Vercel Functions quickstart](https://vercel.com/docs/functions/quickstart)

## Artwork

The built-in ImageGen tool created the original blush watercolor paper and rose-and-cosmos bouquet (`public/assets/postcard.webp` and `postcard-mobile.webp`) and the warm-film triptych of workplace memories (`coffee.webp`, `team.webp`, and `cheers.webp`).

<details>
<summary>Image generation prompts</summary>

**Postcard**

Original editorial watercolor stationery illustration as a wide landscape website postcard background (about 2:1). Warm near-white pink ivory cotton paper, subtle granulated blush watercolor bleeds along the two lower corners and edges. The entire left 56 percent and upper center are extremely quiet near-white paper negative space for HTML typography. On the right, one beautiful natural loose hand-painted bouquet of dusty-rose garden roses, pink cosmos, small burgundy flowers, wispy sage olive eucalyptus and thin long stems tied with a loose blush ribbon. Bouquet centered at x=75%, fully within frame with breathing room, slightly leaning right, airy detailed heirloom watercolor, visible translucent pigment and textured edges. A few delicate flecks near corners, elegant and minimal, sophisticated vintage botanical postcard. No text, no lettering, no typography, no border, no frame, no logo, no watermark. Full bleed paper.

**Sample memories**

Wide landscape triptych, three equal-width rectangular photos edge to edge in one row, precisely at thirds, no borders, no gaps, all exactly same height. For a scrapbook farewell website, three different illustrative sample workplace memories. Left third: close-up overhead three takeaway coffees and croissants on light wooden office table, morning sun. Center third: candid documentary photo of four smiling Southeast Asian office colleagues laughing around a desk in a modern bright workplace, natural casual expressions, medium distance. Right third: close shot group of hands raising glasses of iced tea around a meal at a cozy after-work restaurant. Warm film grain, slightly faded nostalgic pink and cream palette, realistic analog snapshots, uncomplicated subjects easy to read small. No lettering, no logos, no captions.

</details>
