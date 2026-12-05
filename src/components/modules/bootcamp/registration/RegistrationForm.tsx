"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { FormProvider, useForm } from "react-hook-form";
import { Button } from "@/components/elements/Form/button";
import {
  registrationLabels,
  registrationTypes,
  participantCounts,
  type RegistrationFormValues,
  type RegistrationType,
} from "@/lib/bootcamp/registration";
import Stepper from "./components/Stepper";
import DetailsStep from "./slides/DetailsStep";
import PaymentStep from "./slides/PaymentStep";

const steps = ["Register", "Details", "Payment", "Complete"];

export default function RegistrationForm({
  fees,
  instagramUrl,
  posterUrl,
}: {
  fees: Record<RegistrationType, number | null>;
  instagramUrl: string | null;
  posterUrl: string | null;
}) {
  const [step, setStep] = useState(1);
  const [regType, setRegType] = useState<RegistrationType>("individual");
  const [submitError, setSubmitError] = useState("");
  const [inviteByDate, setInviteByDate] = useState(false);
  const form = useForm<RegistrationFormValues>();
  const stepAnchor = useRef<HTMLDivElement>(null);

  function goToStep(next: number) {
    setSubmitError("");
    setStep(next);
    stepAnchor.current?.focus({ preventScroll: true });
    stepAnchor.current?.scrollIntoView({ block: "start" });
  }

  async function submit(values: RegistrationFormValues) {
    if (step !== 3 || fees[regType] === null) return;
    setSubmitError("");

    const { paymentProof, participants, socialProof, ...details } = values;
    const body = new FormData();
    body.set("registration", JSON.stringify({
      ...details,
      regType,
      participants: participants.slice(0, participantCounts[regType]),
      socialProof: instagramUrl && posterUrl ? socialProof : undefined,
    }));
    body.set("paymentProof", paymentProof[0]);

    try {
      const response = await fetch("/api/bootcamp/2026", { method: "POST", body });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || "Could not submit your registration. Please try again.");
      }
      setInviteByDate(result.inviteByDate === true);
      goToStep(4);
      form.reset();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Could not submit your registration.");
    }
  }

  return (
    <div ref={stepAnchor} tabIndex={-1} className="scroll-mt-28 focus:outline-none">
      <Stepper activeStep={step} steps={steps} />
      <FormProvider {...form}>
        <form noValidate onSubmit={(event) => {
          if (step === 3) void form.handleSubmit(submit)(event);
          else event.preventDefault();
        }}>
          {step === 1 && (
            <div className="mx-auto max-w-lg text-center">
              <h1 className="font-avenir-black mb-4 text-3xl text-green-700">
                Start Your Consulting Bootcamp Journey!
              </h1>
              <p className="font-lato-regular mb-8 text-gray-600">
                Ready to develop your critical thinking and problem-solving skills? Choose your
                preferred registration type below to get started.
              </p>
              <div className="space-y-4">
                {registrationTypes.map((type) => (
                  <Button key={type} type="button" variant="outline" size="lg" className="h-auto w-full py-5" onClick={() => {
                    setRegType(type);
                    goToStep(2);
                  }}>
                    {registrationLabels[type]}
                  </Button>
                ))}
              </div>
            </div>
          )}
          {step === 2 && <DetailsStep count={participantCounts[regType]} instagramUrl={instagramUrl} posterUrl={posterUrl} onBack={() => goToStep(1)} onNext={() => goToStep(3)} />}
          {step === 3 && <PaymentStep count={participantCounts[regType]} fee={fees[regType]} error={submitError} onBack={() => {
            form.resetField("paymentProof");
            goToStep(2);
          }} />}
          {step === 4 && (
            <div className="mx-auto max-w-lg text-center">
              <h2 className="font-avenir-black mb-4 text-3xl">Registration Complete!</h2>
              <p className="mb-6 text-gray-700">We received your application and payment proof.</p>
              <p className="rounded-lg border border-green-200 bg-green-50 p-6 text-green-800">
                {inviteByDate ? "Participants will be added to the official WhatsApp group by 18 December 2026." : "Look out for updates about the official WhatsApp group."}
              </p>
              <Link href="/events/bootcamp" className="mt-8 inline-block font-semibold text-green-700 underline">Back to Bootcamp</Link>
            </div>
          )}
        </form>
      </FormProvider>
    </div>
  );
}
