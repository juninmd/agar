import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { InputHandler } from './input.js';

describe('InputHandler keyboard shortcuts', () => {
    let dom;
    let handler;
    let onDash;
    let onAbility;

    beforeEach(() => {
        dom = new JSDOM(`
            <!DOCTYPE html>
            <body>
                <canvas id="game"></canvas>
                <input id="player-name" />
                <textarea id="notes"></textarea>
                <div id="editable" contenteditable="true"></div>
                <button id="mobile-dash-btn"></button>
            </body>
        `, { url: 'http://localhost:8000/' });
        vi.stubGlobal('window', dom.window);
        vi.stubGlobal('document', dom.window.document);

        const canvas = dom.window.document.getElementById('game');
        const dashBtn = dom.window.document.getElementById('mobile-dash-btn');
        handler = new InputHandler(canvas, dashBtn);
        onDash = vi.fn();
        onAbility = vi.fn();
        handler.onDash = onDash;
        handler.onAbility = onAbility;
    });

    afterEach(() => {
        dom.window.close();
        vi.unstubAllGlobals();
    });

    function press(target, code) {
        const event = new dom.window.KeyboardEvent('keydown', { code, bubbles: true });
        target.dispatchEvent(event);
    }

    it('triggers dash and ability on the game window', () => {
        press(dom.window.document.body, 'Space');
        press(dom.window.document.body, 'KeyE');
        expect(onDash).toHaveBeenCalledTimes(1);
        expect(onAbility).toHaveBeenCalledTimes(1);
    });

    it('ignores shortcuts while typing in form fields', () => {
        press(dom.window.document.getElementById('player-name'), 'Space');
        press(dom.window.document.getElementById('player-name'), 'KeyE');
        press(dom.window.document.getElementById('notes'), 'Space');
        press(dom.window.document.getElementById('editable'), 'KeyE');
        expect(onDash).not.toHaveBeenCalled();
        expect(onAbility).not.toHaveBeenCalled();
    });
});
