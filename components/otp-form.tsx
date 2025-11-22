"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { useSignIn, useUser } from "@clerk/nextjs" // Import useUser
import { GalleryVerticalEnd } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"

export function OTPForm({ className, ...props }: React.ComponentProps<"div">) {
  const router = useRouter()
  const { isLoaded, signIn, setActive } = useSignIn()
  const { isSignedIn } = useUser() // Check for an active session
  const [otp, setOtp] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [email, setEmail] = useState("")
  const [isPreparingCode, setIsPreparingCode] = useState(true)
  const hasPreparedCode = useRef(false)
  const isSubmitting = useRef(false)

  useEffect(() => {
    // If user is already signed in (e.g., successful auto-submit), redirect immediately.
    if (isLoaded && isSignedIn) {
        router.push("/dashboard")
        return
    }

    const prepareSecondFactor = async () => {
      if (!isLoaded) return

      // Prevent multiple calls
      if (hasPreparedCode.current) return

      // Get email from sessionStorage
      const userEmail = sessionStorage.getItem("userEmail")

      if (!userEmail || !signIn) {
        // If no email or sign-in object, redirect to login
        router.push("/login")
        return
      }

      setEmail(userEmail)

      try {
        // Mark as preparing to prevent duplicate calls
        hasPreparedCode.current = true

        // Prepare the second factor (email code)
        await signIn.prepareSecondFactor({
          strategy: "email_code",
          emailAddressId: signIn.supportedSecondFactors?.find(
            (factor) => factor.strategy === "email_code"
          )?.emailAddressId || undefined,
        })
        setIsPreparingCode(false)
      } catch (err: any) {
        console.error("Error preparing second factor:", err)
        setError(err.errors?.[0]?.message || "Failed to send verification code")
        setIsPreparingCode(false)
        // Reset flag on error so user can retry
        hasPreparedCode.current = false
      }
    }

    prepareSecondFactor()

    // Cleanup function to reset submission flag on unmount
    return () => {
      isSubmitting.current = false
    }
  }, [isLoaded, signIn, router, isSignedIn]) // Added isSignedIn dependency

  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!isLoaded || !signIn) return

    // Crucial check: If signed in during the process (race condition), redirect.
    if (isSignedIn) {
        router.push("/dashboard")
        return
    }

    // Prevent multiple concurrent submissions
    if (isSubmitting.current) {
      console.log("Already submitting, skipping duplicate call")
      return
    }

    setError("")

    if (otp.length !== 6) {
      setError("Please enter the complete 6-digit code")
      return
    }

    isSubmitting.current = true
    setIsLoading(true)

    try {
      // Attempt the second factor verification
      const signInAttempt = await signIn.attemptSecondFactor({
        strategy: "email_code",
        code: otp,
      })

      console.log("Second factor attempt:", signInAttempt)

      // If verification is complete, set the session and redirect
      if (signInAttempt.status === "complete") {
        await setActive({ session: signInAttempt.createdSessionId })

        // Clear userEmail from sessionStorage on successful login
        sessionStorage.removeItem("userEmail")

        router.push("/dashboard")
      } else {
        setError("Verification incomplete. Please try again.")
        isSubmitting.current = false
      }
    } catch (err: any) {
      console.error("Error verifying code:", err)
      
      // Handle the "You're already signed in" error gracefully
      if (err.errors?.[0]?.code === "session_already_exists") {
        router.push("/dashboard")
      } else {
        setError(err.errors?.[0]?.message || "Invalid verification code")
      }
      isSubmitting.current = false
    } finally {
      setIsLoading(false)
    }
  }, [otp, isLoaded, signIn, setActive, router, isSignedIn]) // Added isSignedIn dependency

  // Auto-submit when OTP reaches 6 digits
  useEffect(() => {
    if (otp.length === 6 && !isLoading && !isSubmitting.current) {
      handleSubmit()
    }
  }, [otp, isLoading, handleSubmit])

  const handleResend = async () => {
    if (!isLoaded || !signIn) return

    setError("")
    setIsLoading(true)
    isSubmitting.current = false // Reset submission flag when resending

    try {
      // Resend the verification code
      await signIn.prepareSecondFactor({
        strategy: "email_code",
        emailAddressId: signIn.supportedSecondFactors?.find(
          (factor) => factor.strategy === "email_code"
        )?.emailAddressId || undefined,
      })
      setOtp("")
    } catch (err: any) {
      console.error("Error resending code:", err)
      setError(err.errors?.[0]?.message || "Failed to resend code")
    } finally {
      setIsLoading(false)
    }
  }

  if (isPreparingCode) {
    return (
      <div className={cn("flex flex-col gap-6 items-center", className)} {...props}>
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
          <GalleryVerticalEnd className="size-6 text-primary animate-pulse" />
        </div>
        <p className="text-muted-foreground">Sending verification code...</p>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 mb-2">
              <GalleryVerticalEnd className="size-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Enter verification code</h1>
            <FieldDescription>
              We sent a code to {email || "your email"}
            </FieldDescription>
          </div>
          {error && (
            <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm text-center">
              {error}
            </div>
          )}
          <Field>
            <FieldLabel htmlFor="otp" className="sr-only">
              Verification code
            </FieldLabel>
            <InputOTP
              maxLength={6}
              id="otp"
              required
              containerClassName="gap-4"
              value={otp}
              onChange={(value) => setOtp(value)}
              disabled={isLoading}
            >
              <InputOTPGroup className="gap-2.5 *:data-[slot=input-otp-slot]:h-16 *:data-[slot=input-otp-slot]:w-12 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border *:data-[slot=input-otp-slot]:text-xl">
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup className="gap-2.5 *:data-[slot=input-otp-slot]:h-16 *:data-[slot=input-otp-slot]:w-12 *:data-[slot=input-otp-slot]:rounded-md *:data-[slot=input-otp-slot]:border *:data-[slot=input-otp-slot]:text-xl">
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
            <FieldDescription className="text-center">
              Didn&apos;t receive the code?{" "}
              <button
                type="button"
                onClick={handleResend}
                disabled={isLoading}
                className="underline underline-offset-4 hover:text-primary"
              >
                Resend
              </button>
            </FieldDescription>
          </Field>
          <Field>
            <Button type="submit" disabled={isLoading || otp.length !== 6} className="h-11">
              {isLoading ? "Verifying..." : "Verify Code"}
            </Button>
          </Field>
        </FieldGroup>
      </form>
      <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </FieldDescription>
    </div>
  )
}