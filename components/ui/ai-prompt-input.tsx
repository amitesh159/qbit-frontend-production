"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, Plus, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

interface AIPromptInputProps {
    onSubmit: (prompt: string, isPublic: boolean) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
}

/**
 * Animated AI prompt input component
 * Features liquid glass styling, placeholder animation, and action buttons
 */
export function AIPromptInput({
    onSubmit,
    placeholder = "Ask Qbit to build you a web app...",
    disabled = false,
    className,
}: AIPromptInputProps) {
    const [value, setValue] = useState("");
    const [isFocused, setIsFocused] = useState(false);
    const [isPublic, setIsPublic] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    }, [value]);

    const handleSubmit = () => {
        if (value.trim() && !disabled) {
            onSubmit(value.trim(), isPublic);
            setValue("");
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <div
            className={cn(
                "relative w-full max-w-3xl mx-auto",
                className
            )}
        >
            {/* Main input container with liquid glass effect */}
            <div
                className={cn(
                    "relative rounded-3xl transition-all duration-300",
                    "bg-white/[0.03] backdrop-blur-xl",
                    "border border-white/[0.08]",
                    "shadow-[0_0_6px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.08),inset_3px_3px_0.5px_-3.5px_rgba(255,255,255,0.09),inset_-3px_-3px_0.5px_-3.5px_rgba(255,255,255,0.85),inset_1px_1px_1px_-0.5px_rgba(255,255,255,0.6),inset_-1px_-1px_1px_-0.5px_rgba(255,255,255,0.6),inset_0_0_6px_6px_rgba(255,255,255,0.12),inset_0_0_2px_2px_rgba(255,255,255,0.06),0_0_12px_rgba(0,0,0,0.15)]",
                    isFocused && "bg-white/[0.05] border-white/[0.12]"
                )}
            >
                {/* Textarea - increased padding for taller container */}
                <div className="relative px-5 pt-5 pb-16">
                    <textarea
                        ref={textareaRef}
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        onKeyDown={handleKeyDown}
                        placeholder={placeholder}
                        disabled={disabled}
                        rows={1}
                        className={cn(
                            "w-full bg-transparent text-white text-base resize-none outline-none",
                            "placeholder:text-white/40 leading-relaxed",
                            "disabled:opacity-50 disabled:cursor-not-allowed"
                        )}
                        style={{ minHeight: "48px" }}
                    />
                </div>

                {/* Bottom toolbar */}
                <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-4 py-3 border-t border-white/[0.05]">
                    {/* Left actions */}
                    <div className="flex items-center gap-2">
                        {/* Add attachment */}
                        <button
                            type="button"
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                            aria-label="Add attachment"
                        >
                            <Plus className="w-4 h-4" />
                            <span className="hidden sm:inline">Add</span>
                        </button>

                        {/* Public toggle */}
                        <button
                            type="button"
                            onClick={() => setIsPublic(!isPublic)}
                            className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition-colors",
                                isPublic
                                    ? "text-green-400 bg-green-400/10"
                                    : "text-white/60 hover:text-white hover:bg-white/10"
                            )}
                            aria-label={isPublic ? "Make private" : "Make public"}
                        >
                            <Globe className="w-4 h-4" />
                            <span className="hidden sm:inline">{isPublic ? "Public" : "Private"}</span>
                        </button>
                    </div>

                    {/* Right actions */}
                    <div className="flex items-center gap-2">
                        {/* Voice input */}
                        <button
                            type="button"
                            className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                            aria-label="Voice input"
                        >
                            <Mic className="w-5 h-5" />
                        </button>

                        {/* Submit button */}
                        <motion.button
                            type="button"
                            onClick={handleSubmit}
                            disabled={!value.trim() || disabled}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className={cn(
                                "p-2 rounded-lg transition-colors",
                                value.trim() && !disabled
                                    ? "bg-white text-black hover:bg-white/90"
                                    : "bg-white/10 text-white/40 cursor-not-allowed"
                            )}
                            aria-label="Send message"
                        >
                            <Send className="w-5 h-5" />
                        </motion.button>
                    </div>
                </div>
            </div>

            {/* Animated placeholder hints */}
            <AnimatePresence mode="wait">
                {!value && !isFocused && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute -bottom-10 left-0 right-0 flex justify-center gap-2 text-sm text-white/40"
                    >
                        <span>Try:</span>
                        <span className="text-white/60">&quot;Build a task manager app&quot;</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
