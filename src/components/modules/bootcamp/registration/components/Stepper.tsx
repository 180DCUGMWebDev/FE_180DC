// /modules/registration/components/Stepper.tsx
"use client";

import React from "react";

interface StepperProps {
  activeStep: number;
  steps: string[];
}

export default function Stepper({ activeStep, steps }: StepperProps) {
  return (
    <ol aria-label="Registration progress" className="mx-auto mb-8 flex w-full max-w-2xl md:mb-12">
      {steps.map((label, index) => {
        const stepNumber = index + 1;
        const isCompleted = stepNumber < activeStep;
        const isActive = stepNumber === activeStep;
        const isLastStep = index === steps.length - 1;

        return (
          <li
            key={label}
            aria-current={isActive ? "step" : undefined}
            className={`flex items-center ${!isLastStep ? "flex-1" : "flex-initial"}`}
          >
            <div className="flex flex-col items-center px-1 text-center sm:px-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full font-bold sm:h-10 sm:w-10 ${isActive || isCompleted ? "bg-green-700 text-white" : "bg-gray-200 text-gray-700"}`}
              >
                {isCompleted ? "✓" : stepNumber}
              </div>

              <span
                className={`font-avenir-regular mt-2 text-xs font-medium sm:text-sm ${isActive || isCompleted ? "text-green-700" : "text-gray-600"}`}
              >
                {label}
              </span>
            </div>

            {!isLastStep && (
              <div aria-hidden="true" className={`h-1 flex-1 ${isCompleted ? "bg-green-700" : "bg-gray-200"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
