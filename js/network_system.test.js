import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NetworkSystem, resolveSocketUrl } from './network_system.js';

function makeFakeSocket() {
    const handlers = {};
    return {
        handlers,
        emitted: [],
        disconnected: false,
        on(event, fn) { handlers[event] = fn; },
        emit(event, payload) { this.emitted.push([event, payload]); },
        disconnect() { this.disconnected = true; }
    };
}

describe('resolveSocketUrl', () => {
    it('uses the relay port for the static dev server', () => {
        expect(resolveSocketUrl({ protocol: 'http:', hostname: 'localhost', port: '8000', origin: 'http://localhost:8000' }))
            .toBe('http://localhost:3000');
        expect(resolveSocketUrl({ protocol: 'http:', hostname: '127.0.0.1', port: '8000', origin: 'http://127.0.0.1:8000' }))
            .toBe('http://127.0.0.1:3000');
    });

    it('uses the page origin for served/production deployments', () => {
        expect(resolveSocketUrl({ protocol: 'https:', hostname: 'agar.example.com', port: '', origin: 'https://agar.example.com' }))
            .toBe('https://agar.example.com');
        expect(resolveSocketUrl({ protocol: 'http:', hostname: 'localhost', port: '3000', origin: 'http://localhost:3000' }))
            .toBe('http://localhost:3000');
    });

    it('falls back to localhost when opened from a non-http origin', () => {
        expect(resolveSocketUrl({ protocol: 'file:', hostname: '', port: '', origin: 'null' }))
            .toBe('http://localhost:3000');
    });
});

describe('NetworkSystem', () => {
    beforeEach(() => {
        vi.stubGlobal('window', { location: { protocol: 'http:', hostname: 'localhost', port: '8000', origin: 'http://localhost:8000' }, io: null });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('disconnects the previous socket when reconnecting', () => {
        const first = makeFakeSocket();
        const second = makeFakeSocket();
        const io = vi.fn().mockReturnValueOnce(first).mockReturnValueOnce(second);
        window.io = io;

        const net = new NetworkSystem();
        net.connect('roomA');
        first.handlers.connect();
        net.otherPlayers.set('stale', { x: 0, y: 0, mass: 1, color: '#000000', lastUpdate: 0 });
        net.connect('roomB');

        expect(first.disconnected).toBe(true);
        expect(second.disconnected).toBe(false);
        expect(net.roomId).toBe('roomB');
        expect(net.otherPlayers.size).toBe(0);
        second.handlers.connect();
        expect(second.emitted).toEqual([['join_room', 'roomB']]);
    });

    it('does nothing without a room id or socket.io client', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const net = new NetworkSystem();
        net.connect('');
        expect(window.io).toBeNull();
        net.connect('roomA');
        expect(net.socket).toBeNull();
        expect(net.isConnected).toBe(false);
        expect(warn).toHaveBeenCalled();
        warn.mockRestore();
    });
});
