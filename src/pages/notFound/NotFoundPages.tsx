


export default function NotFoundPages() {



    const title = "Oops! Page not found.";

    const directions = [
        "translateY(-60px)",
        "translateY(60px)",
        "translateX(-60px)",
        "translateX(60px)",
        "translate(-50px, 50px)",
        "translate(50px, -50px)"
    ];

    return (
        <div className="flex flex-col items-center justify-center h-full bg-gray-100 overflow-hidden relative">
            <div className="animate-danger-scale text-red-600 text-6xl font-extrabold drop-shadow-lg">
                404
            </div>
            <p className=" text-xl text-red-700 mt-6 animate-slide-fade">

                {title.split("").map((char, i) => {
                    const direction = directions[i % directions.length];
                    return (
                        <span
                            key={i}
                            className="inline-block animate-letter font-semibold"
                            style={{
                                animationDelay: `${i * 0.1}s`,
                                '--start-transform': direction
                            } as React.CSSProperties}
                        >
                            {char === " " ? "\u00A0" : char}
                        </span>
                    );
                })}
            </p>

            {/* Animations */}
            <style>{`
                @keyframes dangerScale {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.2); }
                    100% { transform: scale(1); }
                }

                @keyframes slideFade {
                    0% {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    100% {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .animate-danger-scale {
                    animation: dangerScale 1s ease-in-out infinite;
                }

                .animate-slide-fade {
                    animation: slideFade 0.8s ease-out forwards;
                }

                 @keyframes flyLetter {
                    0% {
                        opacity: 0;
                        transform: var(--start-transform);
                    }
                    100% {
                        opacity: 1;
                        transform: translate(0, 0);
                    }
                }

                .animate-letter {
                    display: inline-block;
                    animation: flyLetter 0.7s ease-out forwards;
                    opacity: 0;
                }
            `}</style>
        </div>
    );
}

