// Guards against the click that dismissed a modal immediately reopening a project.
let closedAt = 0;
const REOPEN_GUARD_MS = 300;

export function markModalClosed() {
    closedAt = performance.now();
}

export function isModalReopenBlocked() {
    return performance.now() - closedAt < REOPEN_GUARD_MS;
}
