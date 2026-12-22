const REST_MS = 160;

export interface ApproachMargins {
    readonly early: string;
    readonly latest: string;
}

export function onApproach(
    element: Element,
    { early, latest }: ApproachMargins,
    arrive: () => void,
): () => void {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => {
        clearTimeout(timer);
        nearby.disconnect();
        due.disconnect();
        window.removeEventListener('scroll', waitForRest);
    };
    const finish = () => {
        stop();
        arrive();
    };
    const waitForRest = () => {
        clearTimeout(timer);
        timer = setTimeout(finish, REST_MS);
    };
    const nearby = new IntersectionObserver(
        ([entry]) => {
            window.removeEventListener('scroll', waitForRest);
            clearTimeout(timer);
            if (!entry?.isIntersecting) return;
            window.addEventListener('scroll', waitForRest, { passive: true });
            waitForRest();
        },
        { rootMargin: early },
    );
    const due = new IntersectionObserver(
        ([entry]) => {
            if (entry?.isIntersecting) finish();
        },
        { rootMargin: latest },
    );
    nearby.observe(element);
    due.observe(element);
    return stop;
}
