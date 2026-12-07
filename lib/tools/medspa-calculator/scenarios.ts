import type { CalculatorFormValues } from "./types";

/**
 * The calculator's starting state: one blank service row and zeros.
 * No pre-filled numbers, so nothing reads as an industry benchmark.
 */
export const EMPTY_FORM_VALUES: CalculatorFormValues = {
  services: [{ id: "service-1", name: "", price: 0, monthlyVolume: 0, consumableCost: 0 }],
  providerCompensation: { model: "none" },
  fixedCosts: {
    rent: 0,
    medicalDirectorFee: 0,
    insurance: 0,
    software: 0,
    marketing: 0,
    other: 0,
    loanPayment: 0,
  },
  paymentProcessingPercent: 0,
};

/**
 * Optional "load an example" scenario. It is a made-up, round-number
 * illustration of how the form works. It is NOT an average, benchmark or
 * typical result, and must be labelled that way wherever it is shown.
 *
 * [NEEDED: Anita to supply or approve example values]. Until she does,
 * `approved` stays false and the UI should not offer this scenario.
 */
export const EXAMPLE_SCENARIO: {
  approved: boolean;
  status: string;
  label: string;
  values: CalculatorFormValues;
} = {
  approved: false,
  status: "[NEEDED: Anita to supply or approve example values]",
  label: "Example scenario (made-up numbers for illustration, not industry averages)",
  values: {
    services: [
      { id: "example-neurotoxin", name: "Neurotoxin treatment", price: 400, monthlyVolume: 60, consumableCost: 120 },
      { id: "example-filler", name: "Dermal filler (1 syringe)", price: 700, monthlyVolume: 25, consumableCost: 250 },
      { id: "example-facial", name: "Facial treatment", price: 150, monthlyVolume: 40, consumableCost: 20 },
    ],
    providerCompensation: { model: "percent", percentOfServiceRevenue: 30 },
    fixedCosts: {
      rent: 3000,
      medicalDirectorFee: 1500,
      insurance: 500,
      software: 300,
      marketing: 1000,
      other: 500,
      loanPayment: 0,
    },
    paymentProcessingPercent: 3,
  },
};
