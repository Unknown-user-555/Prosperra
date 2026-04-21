import { FC, useEffect, useState } from "react";

interface TypingEffectProps {
    phrases: string[];
    typingSpeed?: number;
    deletingSpeed?: number;
    delayBetweenPhrases?: number;
    className?: string;
}

const TypingEffect: FC<TypingEffectProps> = ({
    phrases,
    typingSpeed = 80,
    deletingSpeed = 40,
    delayBetweenPhrases = 2000,
    className = "",
}) => {
    const [currentPhraseIndex, setCurrentPhraseIndex] = useState(0);
    const [currentText, setCurrentText] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const phrase = phrases[currentPhraseIndex];
        let timer: ReturnType<typeof setTimeout>;

        if (isDeleting) {
            if (currentText === "") {
                setIsDeleting(false);
                setCurrentPhraseIndex((prev) => (prev + 1) % phrases.length);
                timer = setTimeout(() => { }, 500); // Small pause before typing next
            } else {
                timer = setTimeout(() => {
                    setCurrentText(phrase.substring(0, currentText.length - 1));
                }, deletingSpeed);
            }
        } else {
            if (currentText === phrase) {
                timer = setTimeout(() => {
                    setIsDeleting(true);
                }, delayBetweenPhrases);
            } else {
                timer = setTimeout(() => {
                    setCurrentText(phrase.substring(0, currentText.length + 1));
                }, typingSpeed);
            }
        }

        return () => clearTimeout(timer);
    }, [currentText, isDeleting, phrases, currentPhraseIndex, typingSpeed, deletingSpeed, delayBetweenPhrases]);

    return (
        <span className={className}>
            {currentText}
            <span className="inline-block w-[2px] h-[1.1em] bg-primary ml-1 align-middle animate-pulse" />
        </span>
    );
};

export default TypingEffect;
