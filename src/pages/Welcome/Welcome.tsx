
// export default function Welcome() {
//     return (
       
//         <div
//             className="flex items-center w-full mx-auto h-full justify-center text-white "
//         >
//             <h1 className="text-3xl font-bold text-red-500 mb-6 drop-shadow-xl tracking-wide animate-fade-in transform transition-all duration-500 hover:rotate-[360deg] hover:scale-110">
//                 Welcome to Satya Hindi
//             </h1>
//         </div>


//     )
// }




import { useState, useEffect } from 'react';

export default function Welcome() {
    const [animate, setAnimate] = useState(false);

    useEffect(() => {
        setAnimate(true);
    }, []);

    const generateStars = (count:any) => {
        const stars = [];
        const colors = ['#C11A06', '#C17806', '#C1064F'];

        for (let i = 0; i < count; i++) {
            stars.push({
                id: i,
                color: colors[i % 3],
                size: Math.random() * 4 + 1,
                top: Math.random() * 100,
                left: Math.random() * 100,
                animationDuration: Math.floor(Math.random() * 5 + 3),
                animationDelay: Math.floor(Math.random() * 3),
                opacity: Math.random() * 0.5 + 0.3
            });
        }

        return stars;
    };

    const stars = generateStars(60);

    return (
        <div className="flex flex-col items-center justify-center w-full h-full bg-gray-100 overflow-hidden relative">
            <div className={`transition-all duration-1000 transform ${
                animate ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
            }`}>
                <h1
                    className="text-4xl font-bold text-transparent bg-clip-text mb-6 tracking-wide drop-shadow-lg animate-gradient-move"
                    style={{
                        backgroundImage: 'linear-gradient(to right, #C11A06, #C17806, #C1064F)',
                        backgroundSize: '200% auto',
                        backgroundPosition: '0% 50%'
                    }}
                >
                    Welcome to Satya Hindi
                </h1>
            </div>

            {/* Fast moving stars */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {stars.map((star) => (
                    <div
                        key={star.id}
                        className="absolute rounded-full fast-moving-star"
                        style={{
                            backgroundColor: star.color,
                            width: `${star.size}px`,
                            height: `${star.size}px`,
                            top: `${star.top}%`,
                            left: `${star.left}%`,
                            opacity: star.opacity,
                            animation: `moveFast ${star.animationDuration}s infinite alternate ease-in-out ${star.animationDelay}s`
                        }}
                    />
                ))}
            </div>

            {/* CSS */}
            <style>{`
                @keyframes moveFast {
                    0% { transform: translate(0, 0); }
                    25% { transform: translate(30px, 20px); }
                    50% { transform: translate(10px, 40px); }
                    75% { transform: translate(-25px, 15px); }
                    100% { transform: translate(0, 0); }
                }

                @keyframes gradientMove {
                    0% { background-position: 0% 50%; }
                    100% { background-position: 100% 50%; }
                }

                .animate-gradient-move {
                    animation: gradientMove 5s linear infinite;
                }

                .fast-moving-star {
                    transition: opacity 0.5s ease-in-out;
                }
            `}</style>
        </div>
    );
}
