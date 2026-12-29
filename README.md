# With Love, From Us

A pink farewell postcard with a team video and a separate photo scrapbook. The site uses plain HTML, CSS, and JavaScript with no npm dependencies.

## Run locally

Install Node.js 24 and run:

```sh
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Personalize the postcard

- Edit [public/content.js](public/content.js) to add the recipient’s name and update the sender, message, and memory captions.
- The three memory cards currently use generated sample photos and captions. The scrapbook lives at `/memories.html`. Put your photos in `public/assets/` and add one entry per photo in the `memories` array in `public/content.js`. Use `caption` for the remark below each photo and `alt` for a brief description of the image. The `title` is optional.

## Add the farewell video

1. Combine the clips and export an MP4 with H.264 video and AAC audio.
2. Upload the MP4 to a public [Vercel Blob store](https://vercel.com/docs/vercel-blob/public-storage) or another host that provides a direct video URL. Anyone with the public URL can open it.
3. Paste the direct link into `video.src` in [public/content.js](public/content.js) and redeploy. The player also accepts an optional `video.poster` image URL. An empty `video.src` displays a coming-soon message.

For local testing, put an MP4 in `public/assets/` and set `video.src` to its site path, such as `/assets/farewell.mp4`. Use the hosted video URL for a large final export.

## Deploy to Vercel

Import the project with the **Other** framework preset, or upload the project archive to Vercel Drop. The included config serves `public/`. Use the existing Vercel project when uploading an update to keep the same public URL.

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
