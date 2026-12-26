# Out of the trees and back: Avalanche Lake opens the page

Date: 2026-12-26. Status: approved by Zach and built the same day.

## Intent

Avalanche Lake becomes the fourth place and the first one seen, and the page is redesigned around it. How the site was made moves to the very bottom, so the work comes first. The first screen on phones gets better loading and transitions.

Assumed, not confirmed: this lake was chosen for the feeling of stepping out of the forest and seeing the falls.

## Goals

- On a phone, the name, role and "Get in touch" are readable and usable in the first frame that has any words.
- There is a picture from that same first frame, never an empty dark screen.
- The falls and some of the lake stay clear of the title box.
- Nothing that arrives late disturbs someone who is already reading or scrolling.

Not goals: new paintings, changes to the engine or the Places site, new dependencies, rewriting the job copy.
It has failed if the page is slower to read than today, or the dark trees make words hard to read.

## Approaches

- **A. Out of the trees and back (chosen).** Four places, one day, ending at the next dawn where it began. Most camera and colour work.
- B. One lake all day. Strongest single image and lightest, but loses the seasons behind the jobs.
- C. Swap the opening only. Quickest, but not a redesign.

## The walk

| Hour          | Place            | Section                                 |
| ------------- | ---------------- | --------------------------------------- |
| 6:30          | Avalanche Lake   | Opening                                 |
| 9:00          | Avalanche Lake   | How I lead: past the trees to the falls |
| 13:00         | Columbine Lake   | The backlog, 409 to 10                  |
| 16:00         | The Enchantments | Experience, seasons turning back        |
| 18:40         | Fitz Roy         | Kind words                              |
| 20:25         | Fitz Roy         | Toolkit                                 |
| 22:30         | Fitz Roy         | Contact, stars                          |
| 6:30, next day | Avalanche Lake  | How this site was made                  |

Time only runs forward: the last step passes midnight instead of rewinding the day. The night still must not show at that dawn.

## The opening on phones

What was seen on 26 December, on an emulated iPhone 15, normally and at about 1.6 Mbit/s:

| Problem today                                                                              | Change                                                                                                  |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| On the slow connection the screen is empty and dark until 1.3 to 2 s                        | A 4 KB picture in big pixels is part of the page itself, so the lake is there at once                    |
| The buttons appear only after 1.5 s of animation, on every connection                       | Words and buttons are there from the first frame. Only the frame of the box draws itself, in 0.35 s     |
| The box opens over nothing, then the picture pops in                                       | One idea: the big pixels sharpen in a few hard steps when the still arrives                              |
| On the slow connection the picture breaks up again at 5 s, while people are reading         | The break-up and camera move only play if the engine is ready within 2 s and nobody has scrolled. Later, it fades in where it is |
| The box covers nearly all of the lake                                                      | A tighter box, closer to the bottom edge                                                                |
| The name is shown twice, in the header and the box                                         | The header's name appears once the box has scrolled away                                                |

The move itself, when it plays: from close on the falls, back until the trees frame them.
Scrolling on goes the other way: past the trees, to the falls, then down to the water.
Between places the painting still breaks into big pixels and comes back; the header and shade change colour in the same time.
The same loading order is used on wide windows. With reduced motion or data saver, the still is simply there.

## How this site was made

Last on the page, after Contact. It holds what Color Cycle holds now: four places to choose from (two by two on phones, in a row when wide), the live palette, the time of day, and the switch for moving colours. The header link moves to the end too and is renamed "This site".

Heading: "How this site was made". Words, in all six languages:

> These are my own photos, repainted as living pictures. The image never changes; the water moves because its colors do, the way 1990s games did it. A Rust engine draws it on your graphics chip.
>
> The rest is plain HTML in six languages, built with Astro. It reads fine without JavaScript, and it holds still if you've asked for less motion. I built it with Claude Code.

The links to all nine places and to the longer walkthrough stay.

## Look

Forest green and slate replace the blue of the opening, near `#0f211f` with `#b9d8a4`. Every section's ink and light are taken from its painting at that hour, and checked for contrast (WCAG AA). Lettering, dither and box style stay. The link-preview image becomes Avalanche Lake.

## Constraints

- Avalanche Lake's two scene files (about 950 KB in the repository) come from the same Color Cycle commit as the engine. A visitor downloads one of them: 368 KB on phones, 583 KB on wide windows, against 292 and 454 KB for Columbine Lake today.
- The later places are still fetched only when they are next.
- The policy that blocks unknown scripts stays. The small picture is an image, so no script rule is loosened.
- Nothing new is collected, and the contact form is untouched.

## Checks

The current tests, updated for four places and the new order, plus: buttons usable at first paint; a late engine doesn't move the picture; the box leaves the falls clear at 320, 390 and 430 px; the last scene is dawn, not night; links to every section land right. Then real iPhone Safari, by Zach.

## Left to the builder

Exact camera positions, crops, inks and timings within the above.
