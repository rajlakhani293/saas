"use client";
import { useState } from "react";
import { useSignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";


export function SignupForm() {
    const { signUp, isLoaded, setActive } = useSignUp();
    const router = useRouter();


    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);


    if (!isLoaded) return null;


    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const result = await signUp.create({ emailAddress: email, password });
            if (result.status === "complete") {
                await setActive({ session: result.createdSessionId });
                router.push("/dashboard");
            }
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "Signup failed");
        }
    };


    return (
        <form onSubmit={handleSignup} className="space-y-4">
            {error && <p className="text-red-500 text-sm">{error}</p>}


            <input
                type="email"
                placeholder="Email"
                className="w-full border p-2 rounded"
                onChange={(e) => setEmail(e.target.value)}
            />


            <input
                type="password"
                placeholder="Password"
                className="w-full border p-2 rounded"
                onChange={(e) => setPassword(e.target.value)}
            />


            <button
                type="submit"
                className="w-full bg-black text-white p-2 rounded hover:bg-gray-800"
            >
                Signup
            </button>
        </form>
    );
}