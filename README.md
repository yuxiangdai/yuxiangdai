
![bg](https://github.com/user-attachments/assets/8fa54988-6936-48e1-b21b-776d94c4f553)
<h1 align="center">Yuxiang Dai</h1>
<p align="center">
  Software Engineer · Systems & Agents · Currently in San Francisco
</p>
<p align="center">
  Building reliable systems at the intersection of <b>infrastructure</b>, <b>agents</b>, and <b>human-centered tools</b>.
</p>

---

### Elsewhere

- Personal site: https://yuxiangdai.com
- LinkedIn: https://linkedin.com/in/yuxiangdai

### Photography

The gallery excludes the daytime Crater Lake photograph; the moonrise photo remains.

The homepage name and upper three photos have no shadows; the lower photos retain their shadows.
The tree photo uses a subtle CSS overlay to soften its dark upper corners; the original image is unchanged.
The homepage writing card uses a nearly opaque blue-gray background and a soft shadow to stand out against the trees.

Homepage photos open the gallery on the selected image. Gallery links support
stable, opaque IDs (for example, `/photos?photo=1499a489a966`) instead
of source filenames. Missing or unknown IDs open the first photo. ID mappings live
in `src/utils/photo-ids.js` and should remain stable to preserve saved links.

### Writing and About

`/writing/` and `/about/` share the homepage’s alpine backdrop, typography, and
blue-gray reading panel. About restores the biography and career history from
the previous homepage; résumé access remains separate at `/resume/`.

The attention article uses the same alpine palette with a fixed scenic backdrop,
a dark reading surface, and an Inter title. Article text, math, and figures are preserved.

### Performance

Homepage photo size hints follow the mobile and desktop print widths, including
the desktop composition's height limit. Keep these hints in sync with `PhotoWall`
when changing its layout. Full-size gallery images are generated separately.

Fonts use `font-display: swap` so text remains visible while they load; only the
regular Inter and Crimson Text fonts are preloaded. The gallery countdown animates
in CSS, advances every five seconds, and stops while its tab is hidden. Manual
navigation restarts an eight-second pause before the countdown resumes.
