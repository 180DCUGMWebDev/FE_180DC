"use client";

import { useFormContext } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/elements/Form/button";
import {
  commitmentFeePerPerson,
  formatIDR,
  maxProofKB,
  proofFormats,
  refundSchema,
  validateField,
  type RegistrationFormValues,
} from "@/lib/bootcamp/registration";
import InputField from "../components/InputField";
import UploadFileField from "../components/UploadFileField";

const accountNumber = "709244333300";

export default function PaymentStep({ count, fee, error, onBack }: {
  count: number;
  fee: number | null;
  error: string;
  onBack: () => void;
}) {
  const { register, watch, formState: { errors, isSubmitting } } = useFormContext<RegistrationFormValues>();
  const commitment = count * commitmentFeePerPerson;

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="font-avenir-black mb-6 text-center text-2xl">Finalize Your Registration</h2>
      {fee === null ? (
        <p role="status" className="mb-6 rounded-lg bg-amber-50 p-4 text-amber-900">
          Pricing for this registration type hasn’t been confirmed. Check back before making a transfer.
        </p>
      ) : (
        <fieldset disabled={isSubmitting}>
          <legend className="sr-only">Payment and refund details</legend>
          <div className="mb-6 rounded-lg bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
            The {formatIDR(commitmentFeePerPerson)} commitment fee per person is refundable if you
            attend all sessions and complete all required tasks. Missing sessions or tasks may reduce or
            forfeit the refund under the bootcamp policy.
          </div>

          <div className="mb-8 rounded-lg border-2 border-green-300/50 p-5">
            <h3 className="font-semibold">Total Payment</h3>
            <p className="font-avenir-black my-2 text-3xl">{formatIDR(fee + commitment)}</p>
            <p className="text-sm text-gray-600">{formatIDR(fee)} bootcamp fee + {formatIDR(commitment)} refundable commitment fee</p>
            <h3 className="mt-4 border-t border-gray-200 pt-4 font-semibold">Transfer to This Account</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div><dt className="inline text-gray-600">Bank Name: </dt><dd className="inline font-semibold">Bank CIMB Niaga</dd></div>
              <div className="flex flex-wrap items-center gap-2">
                <dt className="text-gray-600">Account Number:</dt>
                <dd className="text-lg font-bold text-green-700">{accountNumber}</dd>
                <Button type="button" variant="outline" size="sm" onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(accountNumber);
                    toast.success("Account number copied.");
                  } catch {
                    toast.error("Couldn’t copy the account number. Please copy it manually.");
                  }
                }}>Copy</Button>
              </div>
              <div><dt className="inline text-gray-600">Account Holder: </dt><dd className="inline font-semibold">Ni Nyoman Tri Devi Suci Nirmala</dd></div>
            </dl>
            <p className="mt-4 text-sm text-gray-600">Transfer the exact total and upload your payment proof below.</p>
          </div>

          <UploadFileField<RegistrationFormValues>
            label="Upload Payment Proof"
            name="paymentProof"
            register={register}
            watch={watch}
            error={errors.paymentProof}
            accept={Object.keys(proofFormats).join(",")}
            maxSizeKB={maxProofKB}
            validationRules={{
              required: "Payment proof is required.",
              validate: {
                imageType: (files?: FileList) => !files?.[0] || Object.hasOwn(proofFormats, files[0].type) || "Upload a JPEG, PNG, or WebP image.",
              },
            }}
          />
          <InputField<RegistrationFormValues>
            label="Bank Account (for refund)"
            name="refundBank"
            register={register}
            error={errors.refundBank}
            placeholder="e.g. BCA, Mandiri"
            validationRules={{ validate: (value: unknown) => validateField(refundSchema.shape.refundBank, value) }}
          />
          <InputField<RegistrationFormValues>
            label="Bank Account Number (for refund)"
            name="refundNumber"
            register={register}
            error={errors.refundNumber}
            validationRules={{ validate: (value: unknown) => validateField(refundSchema.shape.refundNumber, value) }}
          />
        </fieldset>
      )}
      {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 p-4 text-red-800">{error}</p>}
      <div className="mt-8 flex justify-between gap-4">
        <Button type="button" variant="outline" onClick={onBack} disabled={isSubmitting}>Back</Button>
        {fee !== null && <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Submitting…" : "Submit Registration"}</Button>}
      </div>
    </div>
  );
}
