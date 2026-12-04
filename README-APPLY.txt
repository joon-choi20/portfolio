Joonseo Choi PORTFOLIO - REFINEMENT V3

Design: minimal two-pane Works workspace, image-led project index, full-frame
project viewer, matching detail-page image layouts, separate Sides and CV.
The circular cursor is fixed at 10px and switches between black and white
according to the brightness of the background or the image pixel underneath.
The cursor is not enlarged, animated, or repositioned on click.
Touch and forced-colors devices retain their normal pointer behavior.

INSTALLATION
The patch is relative to the P2 refined version. Unzip the patch over the
root of that repository, preserving the paths. Do not overwrite your data or
assets. For a fresh preview or if using an older version, use the full ZIP.
Open the portfolio-main directory with a static HTTP server. For example:
  python -m http.server 8000
Then visit http://localhost:8000/. For the existing GitHub Pages workflow,
commit the changes and push after reviewing the preview.
Do not test cursor image brightness from file://, because browsers can block
canvas reads from local images. If reading pixels is unavailable the cursor
uses the background color as a fallback.

CONTROLS
Click a left thumbnail, scroll the Works viewer, or use its arrow buttons to
move between projects. On smaller screens the project list scrolls normally.
Sides supports its existing filters. Open gallery images for the lightbox.
The optional tuning panel remains available at ?tune (T to toggle).
The existing data files and original asset files are unchanged.

VERIFICATION
Chromium renders checked at 1440, 1024 and 390px using inlined local HTML,
CSS, JavaScript and image data. Cursor position/size before, during and after
click and brightness switching over image/background pixels were checked.
Actual hosted deployment, all browser engines and physical touch devices
have not been tested.
