import Link from "next/link";

// Each shape is a real output size from the Social Share page
const frames = [
    {
        label: "Instagram square",
        ratio: "1:1",
        className: "aspect-square w-32",
    },
    {
        label: "Instagram portrait",
        ratio: "4:5",
        className: "aspect-[4/5] w-28",
    },
    { label: "Twitter post", ratio: "16:9", className: "aspect-video w-52" },
    { label: "Twitter header", ratio: "3:1", className: "aspect-[3/1] w-64" },
];

export default function LandingPage() {
    return (
        <div className="min-h-screen flex flex-col bg-base-100">
            <header className="navbar max-w-6xl mx-auto px-4">
                <span className="flex-1 text-xl font-bold">
                    AI Media Optimiser
                </span>
                <Link href="/sign-in" className="btn btn-ghost btn-sm">
                    Sign in
                </Link>
            </header>

            <main className="grow max-w-6xl mx-auto w-full px-4 py-12 grid gap-12 lg:grid-cols-2 items-center">
                <section>
                    <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                        Smaller videos. Images that fit every feed.
                    </h1>
                    <p className="mt-5 max-w-md text-lg opacity-70">
                        Upload a video to compress it, or resize one image for
                        Instagram, Twitter, Facebook and LinkedIn.
                    </p>
                    <Link href="/sign-up" className="btn btn-primary mt-8">
                        Create free account
                    </Link>
                </section>

                <section
                    aria-label="Supported image shapes"
                    className="flex flex-wrap items-end justify-center gap-5"
                >
                    {frames.map((frame) => (
                        <figure key={frame.ratio}>
                            <div
                                className={`${frame.className} rounded-md border-2 border-dashed border-primary bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary`}
                            >
                                {frame.ratio}
                            </div>
                            <figcaption className="mt-2 text-sm opacity-70">
                                {frame.label}
                            </figcaption>
                        </figure>
                    ))}
                </section>
            </main>
        </div>
    );
}
