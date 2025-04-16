
import { useState, useEffect } from 'react';

export default function Welcome() {
    const [animate, setAnimate] = useState(false);
    const [showGradient, setShowGradient] = useState(false);
    const [showHindiLetters, setShowHindiLetters] = useState(false);

    useEffect(() => {
        // Start flying animation immediately
        setAnimate(true);

        // Calculate total animation time for letters + extra delay
        const lettersCount = "Welcome to Satya Hindi".length;
        const totalLetterAnimTime = lettersCount * 0.1 + 0.8; // Animation time for last letter

        // Start gradient animation after letters have settled
        const gradientTimer = setTimeout(() => {
            setShowGradient(true);
        }, totalLetterAnimTime * 1000 + 300); // adding 300ms extra buffer

        // Show Hindi letters with smooth fade-in after welcome text is complete
        const hindiLettersTimer = setTimeout(() => {
            setShowHindiLetters(true);
        }, totalLetterAnimTime * 1000 + 500); // adding more delay for dramatic effect

        return () => {
            clearTimeout(gradientTimer);
            clearTimeout(hindiLettersTimer);
        };
    }, []);

    const generateHindiLetters = (count: any) => {
        // Common Hindi characters 
        const hindiChars = [
            // स्वर (Vowels)
            'अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ', 'अं', 'अः',
            
            // व्यंजन (Consonants)
            'क', 'ख', 'ग', 'घ', 'ङ',
            'च', 'छ', 'ज', 'झ', 'ञ',
            'ट', 'ठ', 'ड', 'ढ', 'ण',
            'त', 'थ', 'द', 'ध', 'न', 
            'प', 'फ', 'ब', 'भ', 'म',
            'य', 'र', 'ल', 'व', 
            'श', 'ष', 'स', 'ह',
            
            // संयुक्त व्यंजन और अतिरिक्त अक्षर (Conjunct consonants and additional characters)
            'क्ष', 'त्र', 'ज्ञ', 'श्र',
            
           
        ];
        const colors = ['#C11A06', '#C17806', '#C1064F'];
        const letters = [];

        for (let i = 0; i < count; i++) {
            letters.push({
                id: i,
                character: hindiChars[i % hindiChars.length],
                color: colors[i % 3],
                size: Math.random() * 8 + 8,
                top: Math.random() * 100,
                left: Math.random() * 100,
                animationDuration: Math.floor(Math.random() * 5 + 3),
                animationDelay: Math.floor(Math.random() * 3),
                opacity: Math.random() * 0.5 + 0.5,
                rotation: Math.floor(Math.random() * 360),
                fadeInDelay: i * 20 // slight delay for each letter for smoother overall effect
            });
        }

        return letters;
    };

    const hindiLetters = generateHindiLetters(50);
    const text = "Welcome to Satya Hindi";
    const letters = text.split('');

    // Random directions for each letter to fly in from
    const directions = [
        'translate(-100px, -100px)', // top-left
        'translate(0, -100px)',      // top
        'translate(100px, -100px)',  // top-right
        'translate(-100px, 0)',      // left
        'translate(100px, 0)',       // right
        'translate(-100px, 100px)',  // bottom-left
        'translate(0, 100px)',       // bottom
        'translate(100px, 100px)'    // bottom-right
    ];

    return (
        <div className="flex flex-col items-center justify-center w-full h-full bg-gray-100 overflow-hidden relative">

            <div className="mb-6">
                <h1 className="text-4xl font-bold tracking-wide drop-shadow-lg">
                    {letters.map((letter, index) => (
                        <span
                            key={index}
                            className={`inline-block text-transparent bg-clip-text ${showGradient ? 'animate-gradient-move' : ''}`}
                            style={{
                                backgroundImage: 'linear-gradient(to right, #C11A06, #C17806, #C1064F)',
                                backgroundSize: '200% auto',
                                backgroundPosition: '0% 50%',
                                transform: animate ? 'translate(0, 0)' : directions[index % directions.length],
                                opacity: animate ? 1 : 0,
                                transition: `transform 0.8s ease-out ${index * 0.1}s, opacity 0.8s ease-out ${index * 0.1}s`,
                            }}
                        >
                            {letter === ' ' ? '\u00A0' : letter}
                        </span>
                    ))}
                </h1>
            </div>

            {/* Hindi letters with smooth animation */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {hindiLetters.map((letter) => (
                    <div
                        key={letter.id}
                        className="absolute fast-moving-letter"
                        style={{
                            color: letter.color,
                            fontSize: `${letter.size}px`,
                            fontWeight: 'bold',
                            top: `${letter.top}%`,
                            left: `${letter.left}%`,
                            opacity: showHindiLetters ? letter.opacity : 0,
                            transform: `rotate(${letter.rotation}deg)`,
                            animation: showHindiLetters ? `moveFast ${letter.animationDuration}s infinite alternate ease-in-out ${letter.animationDelay}s` : 'none',
                            transition: `opacity 1s ease-out ${letter.fadeInDelay}ms`,
                            '--rotation': `${letter.rotation}deg`
                        } as React.CSSProperties}
                    >
                        {letter.character}
                    </div>
                ))}
            </div>

            {/* CSS */}
            <style>{`
                @keyframes moveFast {
                    0% { transform: translate(0, 0) rotate(var(--rotation)); }
                    25% { transform: translate(30px, 20px) rotate(var(--rotation)); }
                    50% { transform: translate(10px, 40px) rotate(var(--rotation)); }
                    75% { transform: translate(-25px, 15px) rotate(var(--rotation)); }
                    100% { transform: translate(0, 0) rotate(var(--rotation)); }
                }

                @keyframes gradientMove {
                    0% { background-position: 0% 50%; }
                    100% { background-position: 100% 50%; }
                }

                .animate-gradient-move {
                    animation: gradientMove 5s linear infinite;
                }

                .fast-moving-letter {
                    transition: opacity 0.5s ease-in-out;
                    text-shadow: 0 0 3px rgba(255,255,255,0.7);
                }
            `}</style>
        </div>
    );
}