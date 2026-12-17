"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  Box,
  Button,
  Container,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useAuth } from "@/components/AuthProvider";
import PhoneInTalkIcon from "@mui/icons-material/PhoneInTalk";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import {
  MEMBERSHIP_AMOUNT_PAISE,
  MEMBERSHIP_FEE_TEXT,
  SITTING_AMOUNT_PAISE,
} from "@/lib/pricing";

const buttonSx = {
  mt: 3,
  py: 1.4,
  borderRadius: "14px",
  fontWeight: 600,
  textTransform: "none",
  background: "linear-gradient(90deg, var(--primary), #22c55e)",
  boxShadow: "0 8px 20px rgba(22, 163, 74, 0.3)",
} as const;

const solidButtonSx = {
  mt: 3,
  py: 1.4,
  borderRadius: "14px",
  fontWeight: 600,
  textTransform: "none",
  background: "linear-gradient(90deg, var(--primary), #22c55e)",
  boxShadow: "0 8px 20px rgba(22, 163, 74, 0.3)",
} as const;

const outlineButtonSx = {
  mt: 3,
  py: 1.4,
  borderRadius: "14px",
  fontWeight: 600,
  textTransform: "none",
  color: "var(--primary)",
  border: "1.5px solid var(--primary)",
  bgcolor: "transparent",
  "&:hover": {
    bgcolor: "rgba(22, 163, 74, 0.08)",
    borderColor: "var(--primary)",
  },
} as const;

type PlanCardProps = {
  badge: string;
  amount: string;
  unit: string;
  points: string[];
  highlight?: boolean;
  ribbon?: string;
  note: string;
  children: ReactNode; // the button
};

function PlanCard({
  badge,
  amount,
  unit,
  points,
  highlight,
  ribbon,
  note,
  children,
}: PlanCardProps) {
  return (
    <Box
      sx={{
        position: "relative",
        bgcolor: "var(--white)",
        borderRadius: 4,
        border: highlight ? "2px solid var(--primary)" : "1px solid",
        borderColor: highlight ? "var(--primary)" : "divider",
        boxShadow: highlight
          ? "0 14px 34px rgba(22, 163, 74, 0.18)"
          : "0 2px 8px rgba(22, 163, 74, 0.1)",
        p: { xs: 3, md: 4 },
        display: "flex",
        flexDirection: "column",
      }}
    >
      {ribbon && (
        <Box
          sx={{
            position: "absolute",
            top: -14,
            right: 24,
            px: 1.75,
            py: 0.4,
            borderRadius: 999,
            bgcolor: "var(--primary)",
            color: "var(--white)",
            fontSize: "0.78rem",
            fontWeight: 700,
          }}
        >
          {ribbon}
        </Box>
      )}

      <Box
        sx={{
          alignSelf: "flex-start",
          px: 2,
          py: 0.5,
          borderRadius: 999,
          border: "1.5px solid #86efac",
          color: "var(--primary)",
          fontSize: "0.85rem",
          fontWeight: 600,
        }}
      >
        {badge}
      </Box>

      <Stack direction="row" sx={{ alignItems: "flex-start", mt: 2 }}>
        <Typography
          sx={{
            fontSize: "1.5rem",
            fontWeight: 600,
            mt: 0.8,
            color: "var(--primary)",
          }}
        >
          ₹
        </Typography>
        <Typography
          sx={{
            fontSize: { xs: "3.4rem", md: "4rem" },
            fontWeight: 800,
            lineHeight: 1,
          }}
        >
          {amount}
        </Typography>
        <Typography
          sx={{
            alignSelf: "flex-end",
            ml: 1,
            mb: 0.8,
            fontSize: "1rem",
            fontWeight: 500,
            color: "text.secondary",
          }}
        >
          {unit}
        </Typography>
      </Stack>

      <Stack spacing={1.5} sx={{ mt: 3, flexGrow: 1 }}>
        {points.map((text) => (
          <Stack
            key={text}
            direction="row"
            spacing={1.25}
            sx={{ alignItems: "flex-start" }}
          >
            <CheckCircleIcon
              sx={{ fontSize: 22, color: "var(--primary)", mt: "1px" }}
            />
            <Typography sx={{ lineHeight: 1.6 }}>{text}</Typography>
          </Stack>
        ))}
      </Stack>

      {children}

      <Typography
        sx={{
          mt: 1.5,
          fontSize: "0.8rem",
          color: "text.secondary",
          lineHeight: 1.6,
        }}
      >
        {note}
      </Typography>
    </Box>
  );
}

const benefits = [
  {
    icon: PhoneInTalkIcon,
    text: "Contact details of qualified consultants, and talk to them directly",
  },
  {
    icon: CalendarMonthIcon,
    text: "Valid for ONE year",
  },
  {
    icon: CurrencyRupeeIcon,
    text: "Consultation fees are paid directly to the consultant",
  },
];

// Member sessions, shown as rows (each with its own icon) inside one card
const sessions: {
  icon: typeof SchoolOutlinedIcon;
  title: string;
  text: ReactNode;
}[] = [
  {
    icon: SchoolOutlinedIcon,
    title: "One to One Education Consulting",
    text: "Every Sunday, from 11:00 am to 1:00 pm, one to one Education Consulting for Discuss Daily members only.",
  },
  {
    icon: EventAvailableOutlinedIcon,
    title: "Monthly Q&A Session",
    text: (
      <>
        Every month, on the first Sunday, from 10:00 am to 10:45 am, we conduct
        an online question and answer session for all Discuss Daily members. One
        of our consultants will be available to answer your queries. We publish
        the consultant&apos;s profile in advance, so you can plan to attend.
      </>
    ),
  },
];

export default function MembershipPlanSection() {
  const { user, membership } = useAuth();
  const loggedIn = Boolean(user);
  const isActive = membership?.status === "ACTIVE";

  return (
    <Box
      component="section"
      id="plans"
      sx={{
        bgcolor: "var(--primary-light)",
        scrollMarginTop: { xs: 64, md: 72 },
      }}
    >
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        {/* Heading */}
        <Box sx={{ textAlign: "center", mb: { xs: 5, md: 6 } }}>
          <Typography
            component="h2"
            sx={{ fontSize: { xs: "1.8rem", md: "2.4rem" }, fontWeight: 700 }}
          >
            {/* Our Plans */}
            Membership Plan
          </Typography>
          <Box
            sx={{
              width: 56,
              height: 3,
              bgcolor: "var(--primary)",
              borderRadius: 2,
              mx: "auto",
              mt: 1.5,
            }}
          />
        </Box>

        {/* <Box
          sx={{
            maxWidth: 860,
            mx: "auto",
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: { xs: 4, md: 4 },
          }}
        >
          <PlanCard
            badge="Annual Member"
            amount={String(MEMBERSHIP_AMOUNT_PAISE / 100)}
            unit="per year"
            highlight
            ribbon={SITTING_AMOUNT_PAISE > MEMBERSHIP_AMOUNT_PAISE ? "Best value" : undefined}
            points={[
              "Send consultation requests for the type of help you need",
              "Monthly online Q&A session with our consultants",
              "Valid for ONE year",
              "Consultation fees are paid directly to the consultant",
            ]}
            note="The membership fee is non-refundable."
          >
            {isActive ? (
              <Button
                component={Link}
                href="/membership"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                fullWidth
                sx={solidButtonSx}
              >
                Go to My Membership
              </Button>
            ) : loggedIn ? (
              <Button
                component={Link}
                href="/membership"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                fullWidth
                sx={solidButtonSx}
              >
                Join for {MEMBERSHIP_FEE_TEXT}
              </Button>
            ) : (
              <Button
                component="a"
                href="#register"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                fullWidth
                sx={solidButtonSx}
              >
                Register & Pay {MEMBERSHIP_FEE_TEXT}
              </Button>
            )}
          </PlanCard>

          <PlanCard
            badge="Single Sitting"
            amount={String(SITTING_AMOUNT_PAISE / 100)}
            unit="per sitting"
            points={[
              "One 1-hour consultation, no membership needed",
              "Choose the type of help you need",
              "Your request reaches us once the payment is confirmed",
            ]}
            note={
              isActive
                ? "You are a member, so you can send requests without paying for a sitting."
                : "Pay only when you send your request."
            }
          >
            {isActive ? null : loggedIn ? (
              <Button
                component={Link}
                href="/membership"
                variant="outlined"
                size="large"
                endIcon={<ArrowForwardIcon />}
                fullWidth
                sx={outlineButtonSx}
              >
                Request a sitting
              </Button>
            ) : (
              <Button
                component="a"
                href="#register"
                variant="outlined"
                size="large"
                endIcon={<ArrowForwardIcon />}
                fullWidth
                sx={outlineButtonSx}
              >
                Register & request a sitting
              </Button>
            )}
          </PlanCard>
        </Box> */}

        {/* Two sections, no card: points left, amount right */}
        <Box
          sx={{
            maxWidth: 900,
            mx: "auto",
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1.3fr 1fr" },
            alignItems: "center",
            columnGap: { md: 6 },
            rowGap: { xs: 4, md: 0 },
          }}
        >
          {/* Left: points with icons */}
          <Stack spacing={2.5} sx={{ order: { xs: 2, md: 1 } }}>
            {benefits.map(({ icon: Icon, text }) => (
              <Stack
                key={text}
                direction="row"
                spacing={2}
                sx={{ alignItems: "center" }}
              >
                <Box
                  sx={{
                    width: 52,
                    height: 52,
                    borderRadius: "50%",
                    bgcolor: "rgba(22, 163, 74, 0.12)",
                    border: "1.5px solid #86efac",
                    color: "var(--primary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon sx={{ fontSize: 28 }} />
                </Box>
                <Typography sx={{ lineHeight: 1.6, fontSize: "1.05rem" }}>
                  {text}
                </Typography>
              </Stack>
            ))}
          </Stack>

          {/* Right: badge, amount, button */}
          <Box
            sx={{
              order: { xs: 1, md: 2 },
              display: "flex",
              flexDirection: "column",
              alignItems: { xs: "center", md: "flex-start" },
              textAlign: { xs: "center", md: "left" },
              pl: { md: 6 },
              borderLeft: {
                xs: "none",
                md: "1px solid rgba(22, 163, 74, 0.3)",
              },
            }}
          >
            <Box
              sx={{
                px: 2,
                py: 0.5,
                borderRadius: 999,
                border: "1.5px solid #86efac",
                color: "var(--primary)",
                bgcolor: "transparent",
                fontSize: "0.85rem",
                fontWeight: 600,
              }}
            >
              Annual Member
            </Box>

            <Stack direction="row" sx={{ alignItems: "flex-start", mt: 2 }}>
              <Typography
                sx={{
                  fontSize: "1.7rem",
                  fontWeight: 600,
                  mt: 1,
                  color: "var(--primary)",
                }}
              >
                ₹
              </Typography>
              <Typography
                sx={{
                  fontSize: { xs: "4.2rem", md: "5rem" },
                  fontWeight: 800,
                  lineHeight: 1,
                }}
              >
                3650
              </Typography>
              <Typography
                sx={{
                  alignSelf: "flex-end",
                  ml: 1,
                  mb: { xs: 0.8, md: 1 },
                  fontSize: "1.05rem",
                  fontWeight: 500,
                  color: "text.secondary",
                }}
              >
                per year
              </Typography>
            </Stack>

            {isActive ? (
              <Button
                component={Link}
                href="/membership"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                fullWidth
                sx={buttonSx}
              >
                Go to My Membership
              </Button>
            ) : (
              // <Button
              //   component="a"
              //   href="#register"
              //   variant="contained"
              //   size="large"
              //   endIcon={<ArrowForwardIcon />}
              //   fullWidth
              //   sx={buttonSx}
              // >
              //   Register & Pay ₹3650
              // </Button>
              <Button
                component={Link}
                href={loggedIn ? "/membership" : "#register"}
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                fullWidth
                sx={buttonSx}
              >
                {loggedIn
                  ? `Pay ${MEMBERSHIP_FEE_TEXT}`
                  : `Register & Pay ${MEMBERSHIP_FEE_TEXT}`}
              </Button>
            )}

            <Typography
              sx={{
                mt: 1.5,
                fontSize: "0.8rem",
                color: "text.secondary",
                lineHeight: 1.6,
              }}
            >
              The membership fee is non-refundable.
            </Typography>
          </Box>
        </Box>

        {/* Member sessions: one card, one row per session, each with its own icon */}
        <Box
          sx={{
            maxWidth: 860,
            mx: "auto",
            mt: { xs: 4, md: 5 },
            bgcolor: "var(--white)",
            border: "1px solid",
            borderColor: "rgba(22, 163, 74, 0.3)",
            borderRadius: 4,
            boxShadow: "0 2px 8px rgba(22, 163, 74, 0.1)",
            p: { xs: 3, md: 4 },
          }}
        >
          {sessions.map(({ icon: Icon, title, text }, index) => (
            <Box key={title}>
              {index > 0 && (
                <Divider
                  sx={{
                    my: { xs: 3, md: 3.5 },
                    borderColor: "rgba(22, 163, 74, 0.3)",
                  }}
                />
              )}

              <Box
                sx={{
                  display: "flex",
                  gap: { xs: 2, md: 3 },
                  alignItems: "flex-start",
                  flexDirection: { xs: "column", sm: "row" },
                }}
              >
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    bgcolor: "rgba(22, 163, 74, 0.12)",
                    border: "1.5px solid #86efac",
                    color: "var(--primary)",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon sx={{ fontSize: 30 }} />
                </Box>

                <Box>
                  <Typography
                    component="h3"
                    sx={{ fontSize: "1.3rem", fontWeight: 700 }}
                  >
                    {title}
                  </Typography>
                  <Typography sx={{ mt: 1, lineHeight: 1.8 }}>
                    {text}
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
