import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { DatabaseUI } from './database_ui.js';

describe('DatabaseUI modal accessibility', () => {
    let dom;
    let ui;

    beforeEach(() => {
        dom = new JSDOM(`
            <!DOCTYPE html>
            <body>
                <button id="database-btn">OPEN</button>
                <div id="database-modal" class="hidden">
                    <button id="close-db-btn">X</button>
                    <div id="lore-list"></div>
                </div>
            </body>
        `);
        vi.stubGlobal('window', dom.window);
        vi.stubGlobal('document', dom.window.document);
        ui = new DatabaseUI({ fragments: [] });
    });

    afterEach(() => {
        dom.window.close();
        vi.unstubAllGlobals();
    });

    it('opens from the button and moves focus to close', () => {
        document.getElementById('database-btn').click();
        expect(ui.modal.classList.contains('hidden')).toBe(false);
        expect(document.activeElement.id).toBe('close-db-btn');
    });

    it('closes on Escape and restores focus to the trigger', () => {
        ui.open();
        document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(ui.modal.classList.contains('hidden')).toBe(true);
        expect(document.activeElement.id).toBe('database-btn');
    });

    it('closes when clicking the backdrop', () => {
        ui.open();
        ui.modal.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
        expect(ui.modal.classList.contains('hidden')).toBe(true);
    });
});
