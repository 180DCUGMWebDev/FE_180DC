"use client";

import { useFormContext, type FieldPath } from "react-hook-form";
import { Button } from "@/components/elements/Form/button";
import {
  participantSchema,
  referralSources,
  validateField,
  webLink,
  type Participant,
  type RegistrationFormValues,
} from "@/lib/bootcamp/registration";
import InputField from "../components/InputField";
import SelectField from "../components/SelectField";

const fields: { name: keyof Participant; label: string; type?: string; placeholder?: string }[] = [
  { name: "fullName", label: "Full Name", placeholder: "e.g. John Doe" },
  { name: "email", label: "Email Address", type: "email", placeholder: "e.g. john@example.com" },
  { name: "whatsapp", label: "WhatsApp Number", type: "tel", placeholder: "e.g. +6281234567890" },
  { name: "affiliation", label: "Current Affiliation (University / School / Other)", placeholder: "e.g. Universitas Gadjah Mada" },
  { name: "academicYear", label: "Academic Year / Graduation Year", placeholder: "e.g. 2027" },
  { name: "faculty", label: "Faculty", placeholder: "e.g. Engineering, or N/A" },
  { name: "major", label: "Major", placeholder: "e.g. Computer Science, or N/A" },
  { name: "motivation", label: "Motivation Letter" },
  { name: "cv", label: "CV Link (Google Drive, etc.)", type: "url", placeholder: "https://drive.google.com/…" },
];

export default function DetailsStep({ count, instagramUrl, posterUrl, onBack, onNext }: {
  count: number;
  instagramUrl: string | null;
  posterUrl: string | null;
  onBack: () => void;
  onNext: () => void;
}) {
  const { register, control, trigger, getValues, setError, formState: { errors } } = useFormContext<RegistrationFormValues>();
  const indices = Array.from({ length: count }, (_, index) => index);

  async function validateDetails() {
    const names: FieldPath<RegistrationFormValues>[] = ["findUs"];
    if (instagramUrl && posterUrl) names.push("socialProof");
    for (const index of indices) {
      for (const { name } of fields) names.push(`participants.${index}.${name}`);
    }
    if (!await trigger(names, { shouldFocus: true })) return;

    const emails = new Set<string>();
    for (const index of indices) {
      const path = `participants.${index}.email` as const;
      const email = getValues(path).trim().toLowerCase();
      if (emails.has(email)) {
        setError(path, { message: "Each participant must have a different email address." }, { shouldFocus: true });
        return;
      }
      emails.add(email);
    }
    onNext();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h2 className="mb-8 text-center text-2xl font-semibold">Participant Details</h2>
      {indices.map((index) => (
        <fieldset key={index} className="mb-5 rounded-lg border border-gray-200 px-4 pb-4 sm:px-6">
          <legend className="px-2 text-lg font-semibold">Participant {index + 1}</legend>
          {fields.map(({ name, label, type, placeholder }) => (
            <InputField<RegistrationFormValues>
              key={name}
              label={label}
              name={`participants.${index}.${name}`}
              register={register}
              error={errors.participants?.[index]?.[name]}
              type={type}
              as={name === "motivation" ? "textarea" : "input"}
              placeholder={placeholder}
              validationRules={{ validate: (value: unknown) => validateField(participantSchema.shape[name], value) }}
            />
          ))}
          <p className="text-xs text-gray-600">For Google Drive links, set access to “Anyone with the link” so we can review your CV.</p>
        </fieldset>
      ))}

      <SelectField<RegistrationFormValues>
        control={control}
        name="findUs"
        label="How did you find us?"
        placeholder="Select an option…"
        options={[...referralSources]}
        validationRules={{ required: "Please select one option." }}
        error={errors.findUs}
      />

      <div className="mt-5 rounded-lg border border-gray-200 p-4">
        <h3 className="mb-2 font-semibold">Social Media Proof</h3>
        {instagramUrl && posterUrl ? (
          <>
            <ol className="ml-4 list-decimal space-y-1 text-sm text-gray-700">
              <li>Follow <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">@180dccaseseries</a> on Instagram.</li>
              <li>Share the <a href={posterUrl} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">bootcamp poster</a> on your Instagram story.</li>
              <li>Upload both screenshots to a Google Drive folder set to “Anyone with the link.”</li>
            </ol>
            <InputField<RegistrationFormValues>
              label="Google Drive Link"
              name="socialProof"
              type="url"
              register={register}
              error={errors.socialProof}
              validationRules={{ validate: (value: unknown) => validateField(webLink, value) }}
              placeholder="https://drive.google.com/…"
            />
          </>
        ) : <p className="text-sm text-gray-600">The @180dccaseseries and story poster links are coming soon. No proof is required yet.</p>}
      </div>
      <div className="mt-8 flex justify-between">
        <Button type="button" variant="outline" onClick={onBack}>Back</Button>
        <Button type="button" onClick={validateDetails}>Next</Button>
      </div>
    </div>
  );
}
