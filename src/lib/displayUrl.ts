export function displayUrl(href: string): string {
    const url = new URL(href);
    const rest = `${url.pathname}${url.search}${url.hash}`;
    return rest === '/' ? url.host : `${url.host}${rest}`;
}
