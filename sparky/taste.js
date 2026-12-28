// Sparky, and a taste of power-user mode. Sparky sneaks out from behind "Enter HERE to Discover More"; whoever catches
// Sparky (a click, a tap, or the keyboard) gets forty-five seconds of what the résumé site has in full (resume/js/power.js,
// where the figure below comes from). A few quiet seconds, a quick rise, a height, and a slower way down to the plain page.
//
// It never starts by itself and keeps nothing on the device. Escape, or the button that stays in sight, ends it at once.
// The figure cannot flash: every pixel is held under a relative luminance of 0.1, and a flash (WCAG 2.3.1) needs a change
// of 0.1. Where less motion is asked for, on a phone, with data-saver or a small memory, it is one still picture, and says so.
// Slow frames get fewer pixels, and frames that stay slow end it. scripts/check-taste.mjs measures it.
(function () {
    const LENGTH = 45; // seconds
    const root = document.documentElement;
    const sparky = document.querySelector('.sparky');
    if (!sparky) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const small = (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= 820)
        || !!navigator.connection?.saveData || (navigator.deviceMemory !== undefined && navigator.deviceMemory <= 4);
    const FULL = 'https://drasticstatic.github.io/resume/pages/about.html#the-name';

    const ease = (t, from, to) => { const x = Math.min(1, Math.max(0, (t - from) / (to - from))); return x * x * x * (x * (6 * x - 15) + 10); };
    const strengths = (t) => ({
        lit: ease(t, 1.5, 12) * (1 - ease(t, 30, 44.5)),
        fold: ease(t, 6, 16) * (1 - ease(t, 28, 41)),
        wild: ease(t, 9, 18) * (1 - ease(t, 24, 37)),
    });

    const VERTEX = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    const FRAGMENT = `#version 300 es
    precision highp float;
    uniform vec2 size; uniform float time, travel, fold, wild, pixel; uniform vec2 lean; uniform vec4 tones;
    out vec4 colour;
    const float PI = 3.14159265;

    vec3 ramp(float h) { // the spark's colours, as light
        h = fract(h) * 6.;
        vec3 violet = vec3(.2, .1, 1.), cyan = vec3(.03, .62, 1.), green = vec3(.03, 1., .43),
             gold = vec3(1., .75, .07), coral = vec3(1., .1, .05), magenta = vec3(1., .03, .39);
        vec3 c = mix(violet, cyan, smoothstep(0., 1., h));
        c = mix(c, green, smoothstep(1., 2., h));
        c = mix(c, gold, smoothstep(2., 3., h));
        c = mix(c, coral, smoothstep(3., 4., h));
        c = mix(c, magenta, smoothstep(4., 5., h));
        return mix(c, violet, smoothstep(5., 6., h));
    }

    float plate(vec2 v, vec2 t) {
        v *= PI;
        return cos(t.x * v.x) * cos(t.y * v.y) - cos(t.y * v.x) * cos(t.x * v.y);
    }

    float sung(vec2 v, float tone) { return mix(plate(v * .5, tones.xy), plate(v * .5, tones.zw), tone); }

    void main() {
        vec2 q = (gl_FragCoord.xy - .5 * size) / min(size.x, size.y);
        q -= lean * .07;
        float far = length(q);
        vec3 light = vec3(0.);
        for (int i = 0; i < 4; i++) {
            float k = float(i);
            float depth = fract(k / 4. + travel);          // 0 far away, 1 passing the reader
            float shown = pow(sin(PI * depth), 2.);
            float scale = exp(mix(1.9, -.9, depth));
            float turn = time * .017 * (mod(k, 2.) * 2. - 1.) + k * .4;
            vec2 v = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * (q + lean * .05 * depth) * scale;
            v *= 1. + .045 * sin(time * .31 + k * 1.7);     // the breath
            float r = length(v);
            float twist = wild * .95 * sin(time * .11 - r * 1.1 + k);   // at the height the plate turns against itself
            v = mat2(cos(twist), -sin(twist), sin(twist), cos(twist)) * v;
            float tone = .5 + .5 * sin(time * .06 + k * 1.3);
            float loose = .06 + .26 * wild;                 // the plate is not quite rigid
            float f = 0.;
            if (fold < .999) f = (1. - fold) * sung(v + loose * sin(v.yx * 4. + time * .13 + k), tone);
            if (fold > .001) {
                float a = atan(v.y, v.x), wedge = PI / 6.;
                a = abs(mod(a, wedge * 2.) - wedge);        // twelve mirrors
                vec2 m = r * vec2(cos(a), sin(a));
                f += fold * sung(m + loose * sin(m.yx * 4. + time * .13 + k), tone);
            }
            float away = abs(f) / max(fwidth(f), 1e-4) * pixel;   // distance to the still line, in points
            float wide = 1.1 + 2.2 * depth;
            float line = exp(-away * away / (2. * wide * wide)) + .2 * exp(-away / (wide * 4.));
            // the levels between the still lines, as on a map, travelling slowly outward
            float level = sin(f * 7. - time * .16 + k);
            float near = abs(level) / max(fwidth(level), 1e-4) * pixel;
            line += .3 * exp(-near * near) * smoothstep(.1, .5, depth);
            vec3 hue = ramp(k * .21 + r * .16 - time * .011 + f * (.05 + .2 * wild));
            light += shown * hue * (line * .6 + .012 * f * f);
        }
        light += vec3(1., .5, .16) * .1 * exp(-far * 9.) + vec3(.2, .03, 1.) * .1 * exp(-far * 2.6);
        float bright = dot(light, vec3(.2126, .7152, .0722));
        light *= pow(1. + pow(bright / .092, 4.), -.25);     // the ceiling: never past .092, whatever is added above
        light += vec3(.0035, .0012, .016);
        colour = vec4(pow(clamp(light, 0., 1.), vec3(1. / 2.2)), 1.);
    }`;

    let gl = null, canvas = null, at = {};
    function makeCanvas() {
        canvas = document.createElement('canvas');
        canvas.className = 'taste-field';
        canvas.setAttribute('aria-hidden', 'true');
        gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
        if (!gl) return;
        const program = gl.createProgram();
        [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
        });
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl = null; return; }
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const a = gl.getAttribLocation(program, 'a');
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        ['size', 'time', 'travel', 'fold', 'wild', 'pixel', 'lean', 'tones'].forEach((n) => { at[n] = gl.getUniformLocation(program, n); });
        const mine = canvas;
        canvas.addEventListener('webglcontextlost', () => { if (canvas !== mine) return; gl = null; if (on) leave('The figure stopped on this device. The whole mode is on the résumé site.'); });
    }
    let scale = 0.6;
    function fit() {
        const k = scale * Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.max(1, Math.round(innerWidth * k));
        canvas.height = Math.max(1, Math.round(innerHeight * k));
        gl.viewport(0, 0, canvas.width, canvas.height);
    }

    let time = 40, travel = 0.44, arc = 0, on = false, frame = 0, last = 0, clock = 0, count = 0, spent = 0, lit = -1;
    let force = strengths(0);
    const panel = document.querySelector('main > section');
    // The panel rests while someone is aiming at something in it: for as long as the pointer moves there, and a second more.
    // A pointer that only lies there does not hold it: Sparky is in the panel, so after the catch it always lies there.
    let calm = 1, aimed = -1e4;
    panel.addEventListener('pointermove', () => { aimed = performance.now(); });
    panel.addEventListener('pointerleave', () => { aimed = -1e4; });

    function draw() {
        gl.uniform2f(at.size, canvas.width, canvas.height);
        gl.uniform1f(at.time, time);
        gl.uniform1f(at.travel, travel);
        gl.uniform1f(at.fold, force.fold);
        gl.uniform1f(at.wild, force.wild);
        gl.uniform1f(at.pixel, innerWidth / canvas.width);
        gl.uniform2f(at.lean, 0, 0);
        gl.uniform4f(at.tones, 2, 5, 3, 7);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        canvas.style.opacity = force.lit.toFixed(4);
        // this one has the whole page's styles worked out again, so only when it has changed by a hundredth
        const next = Math.round(force.lit * 100) / 100;
        if (next !== lit) { lit = next; root.style.setProperty('--lit', lit); }
    }
    function sway(dt) {
        clock += dt;
        const quiet = performance.now() - aimed < 1000 || panel.contains(document.activeElement); // what is aimed at, or has the keyboard in it, comes to rest
        calm += ((quiet ? 0 : 1) - calm) * (1 - Math.exp(-dt / 0.6));
        const w = force.wild * calm, b = force.lit * calm;
        panel.style.scale = (1 + 0.014 * b * Math.sin(clock * 0.7)).toFixed(4);
        panel.style.rotate = `${(1.5 * w * Math.sin(clock * 0.43)).toFixed(3)}deg`;
        panel.style.translate = `${(12 * w * Math.sin(clock * 0.37)).toFixed(1)}px ${(8 * w * Math.sin(clock * 0.51)).toFixed(1)}px`;
    }
    function tick(now) {
        frame = requestAnimationFrame(tick);
        const gap = now - last;
        if (gap < 21) return;
        last = now;
        // the pace is judged over twenty drawings; a single long pause is not held against the device
        spent += Math.min(gap, 250);
        if (++count === 20) {
            const pace = spent / count;
            count = spent = 0;
            if (pace > 45 && scale > 0.3) { scale = scale > 0.42 ? 0.42 : 0.3; fit(); }
            else if (pace > 60) { leave('Frames came slowly here, so it stopped. The résumé site has a version that holds still.'); return; }
        }
        arc += Math.min(gap, 1000) / 1000;
        if (arc >= LENGTH) { leave('That was a taste. The whole of it is on the résumé site, behind the name.', true); return; }
        const dt = Math.min(gap, 100) / 1000; // on a busy computer it keeps its pace, in fewer pictures
        force = strengths(arc);
        time += dt * (1 + 1.8 * force.wild);
        travel += dt * 0.011 * (1.2 + 3 * force.wild);
        draw();
        sway(dt);
    }
    const start = () => { if (on && !frame && !document.hidden && !still.matches && !small) { last = performance.now(); count = spent = 0; frame = requestAnimationFrame(tick); } };
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };

    /* ---------- the bar: the way out, and at the end the way on ---------- */
    const bar = document.createElement('div');
    bar.className = 'taste-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'A taste of power-user mode');
    bar.innerHTML = `<p role="status"></p><a href="${FULL}">Take me there</a><button type="button"></button>`;
    const [words, onward, back] = bar.children;
    let speak = 0;
    function say(text, further) {
        onward.hidden = !further;
        back.textContent = on ? 'Back to the plain page' : 'Close';
        document.body.append(bar);
        clearTimeout(speak);
        speak = setTimeout(() => { words.textContent = text; }, 60); // a screen reader that has just met the bar hears it
    }
    back.addEventListener('click', () => { if (on) leave(); else close(); });
    function close() {
        const inBar = bar.contains(document.activeElement);
        clearTimeout(speak);
        words.textContent = '';
        bar.remove();
        if (inBar) sparky.focus({ preventScroll: true });
    }

    function enter() {
        if (on) { leave(); return; }
        if (!gl) makeCanvas();
        if (!gl) { say('This browser cannot draw the moving figure. The résumé site has a still version.', true); return; }
        on = true;
        arc = 0;
        lit = -1;
        calm = 1;
        aimed = -1e4;
        const held = still.matches || small;
        force = held ? { lit: 1, fold: 1, wild: 0 } : strengths(0);
        document.body.prepend(canvas);
        fit();
        draw();
        root.classList.add('taste');
        if (held) {
            say(still.matches ? 'You caught Sparky. Your device asks for less motion, so this is a still picture of it.' : 'You caught Sparky. On a phone or a smaller device this is a still picture; on a computer it moves.', true);
            return;
        }
        sparky.blur(); // or the panel would hold still for the keyboard's sake
        say('You caught Sparky. Wait for it. It passes in under a minute; Escape leaves at once.');
        start();
    }
    function leave(text, further = true) {
        on = false;
        stop();
        canvas.remove();
        const spent = gl;
        gl = canvas = null;
        spent?.getExtension('WEBGL_lose_context')?.loseContext(); // its memory goes back at once
        root.classList.remove('taste');
        root.style.removeProperty('--lit');
        ['scale', 'rotate', 'translate'].forEach((k) => panel.style.removeProperty(k));
        if (text) say(text, further); else close();
    }

    window.taste = { enter, length: LENGTH, get at() { return on ? arc : null; }, set at(s) { if (on) { arc = Math.min(LENGTH - 0.01, Math.max(0, s)); force = strengths(arc); draw(); } } };
    sparky.addEventListener('click', enter);
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
        if (on) leave(); else if (bar.isConnected) close();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    addEventListener('resize', () => { if (on) { fit(); draw(); } });
    still.addEventListener('change', () => { if (on) leave(); });
})();
