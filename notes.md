Notes
Six blocks, six files. The core loads first, each component declares its deps and phase, and the registry refuses to boot out of order — core.ai will not register before core.field exists.

Phases matter and are not decorative. core.input.touch sits in pre so pan and zoom land before the field reads the camera. core.ai sits in sim at order 40, after the field's own update at order 10. core.audio sits in post so it hears state changes after simulation settles. core.ui draws in overlay, last.

Audio is gesture-gated: nothing is constructed until the first pointer down, so the context starts unsuspended. Mute writes through master.gain rather than tearing anything down.

The AI has a budget of 700 with a 1.4× despawn threshold, so it self-limits and never reaches the 4096 cap. Tap a dot to pulse it — neighbours within 60 gain hp and the audio layer fires.

Every component carries save and load, so Core.saveLocal captures the whole session including camera and mute state. Record and Replay use the checksum for verification.

To swap the renderer for the v12 WebGL dot engine, replace coolcore-field.html.js and keep the id core.field, the view:* subscriptions, and the field:select emit. Nothing else changes.