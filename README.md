# AceSocialz

**Behind every brand is a person.**

Landing page for AceSocialz, a UAE content studio for founders, executives and personal brands. Plain HTML, CSS and a little JavaScript. No build step, no dependencies.

## Pages

```
index.html               Home: intro, once-off shoot (#shoot-day), what I do, reviews slider
work/index.html          Projects gallery with filters
work/wind-it-up-watches/  Wind It Up project page (video header, scrolling photo reel, testimonial)
blog/index.html          Blog list
blog/<post>/index.html   One folder per post
work-with-me/index.html  Enquiry form (sends via Web3Forms to the email on the Web3Forms account). Add ?for=shoot or ?for=monthly to a link to pre-pick what they need
thanks/index.html        Shown after an enquiry is sent
styles.css, script.js    Shared styles and the gallery filter
assets/work/<project>/   Project photos (resized to 1600px, metadata stripped)
```

To add a project photo: drop it in `assets/work/<project>/` and add a `<figure class="item" data-cat="...">` to `work/index.html`.
The home page reviews slider holds real reviews from Steve (Wind It Up, split across two cards), Maria (Maria Fenton Coaching) and Jenny (Coffee Connect). The set of cards appears four times so the loop has no gaps; the last three sets are `aria-hidden`. Add a new review to all four. Use `review--long` for longer reviews.

## Brand

| Colour    | Hex       |
|-----------|-----------|
| Charcoal  | `#202020` |
| Off-white | `#F2F0E8` |
| Stone     | `#D0D0C8` |
| Scarlet   | `#E4442D` |

## Before launch

- Replace the images in `assets/img/` with real shoot photos (same file names). The current ones are low-resolution crops from the brand board.
- Check the email (`aisling@acesocialz.com`) and Instagram (`@acesocialz`) in the contact section.

## Preview

Open `index.html` in a browser, or run `python3 -m http.server 8000` and visit http://localhost:8000.
