import type { ReactNode } from "react";
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";

import { SITE_LABEL, SITE_URL, CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/site";

interface SittingPaymentConfirmationProps {
  name: string;
  amountText: string;
  paymentId: string;
  paidOn: string;
  specialityName: string;
  scenarioLabel: string;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Text style={{ margin: "6px 0", fontSize: "14px", color: "#0f172a" }}>
      <span style={{ color: "#64748b" }}>{label}: </span>
      <strong>{children}</strong>
    </Text>
  );
}

export default function SittingPaymentConfirmation({
  name,
  amountText,
  paymentId,
  paidOn,
  specialityName,
  scenarioLabel,
}: SittingPaymentConfirmationProps) {
  return (
    <Html>
      <Head />
      <Preview>
        Payment received: your Discuss Daily consultation request is with us
      </Preview>

      <Body
        style={{
          backgroundColor: "#f5f7fa",
          fontFamily: "Arial, sans-serif",
          padding: "30px 0",
        }}
      >
        <Container
          style={{
            maxWidth: "600px",
            margin: "0 auto",
            backgroundColor: "#ffffff",
            borderRadius: "8px",
            border: "1px solid #e5e7eb",
            padding: "30px",
          }}
        >
          <Heading
            style={{
              color: "#16a34a",
              fontSize: "24px",
              marginBottom: "20px",
            }}
          >
            Payment Received
          </Heading>

          <Text>
            Dear <strong>{name}</strong>,
          </Text>
          <Text>
            Thank you. We have received your payment for a single consultation
            sitting, and your request is now with our team. We will contact you
            soon to fix a <strong>1-hour</strong> time that suits you.
          </Text>

          <Section
            style={{
              backgroundColor: "#f0fdf4",
              borderRadius: "8px",
              padding: "12px 18px",
              margin: "20px 0",
            }}
          >
            <Row label="Amount paid">{amountText}</Row>
            <Row label="Payment ID">{paymentId}</Row>
            <Row label="Paid on">{paidOn}</Row>
            <Row label="Scenario">{scenarioLabel}</Row>
            <Row label="Type of help">{specialityName}</Row>
          </Section>

          <Text style={{ fontSize: "13px", color: "#64748b" }}>
            This payment covers one sitting. Please keep this email as your
            receipt.
          </Text>

          <Section
            style={{
              marginTop: "30px",
              borderTop: "1px solid #e5e7eb",
              paddingTop: "20px",
            }}
          >
            <Text style={{ fontWeight: "bold", color: "#0f172a" }}>
              Discuss Daily Team
            </Text>

            <Text style={{ fontSize: "13px", color: "#64748b" }}>
              <Link
                href={SITE_URL}
                style={{ color: "#16a34a", textDecoration: "underline" }}
              >
                {SITE_LABEL}
              </Link>
              {" · "}
              <Link
                href={`mailto:${CONTACT_EMAIL}`}
                style={{ color: "#64748b" }}
              >
                {CONTACT_EMAIL}
              </Link>
              {" · "}
              <Link
                href={`tel:${CONTACT_PHONE.replace(/\s/g, "")}`}
                style={{ color: "#64748b" }}
              >
                {CONTACT_PHONE}
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
