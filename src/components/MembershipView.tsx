"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  LinearProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import CloseIcon from "@mui/icons-material/Close";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import { startPayment, type SittingRequest } from "@/lib/pay-client";
import {
  SCENARIO_KEYS,
  SCENARIO_LABELS,
  type ScenarioKey,
} from "@/lib/scenarios";
import {
  MEMBERSHIP_FEE_TEXT,
  SITTING_FEE_TEXT,
  SITTING_ENABLED,
} from "@/lib/pricing";
import { QNA_TIME_TEXT } from "@/lib/session";

// Only what the request form needs: the type of help, no consultant details
type Speciality = {
  id: number;
  name: string;
  isOther: boolean;
  forPersonal: boolean;
  forProfessional: boolean;
};

type AppointmentRow = {
  id: number;
  scenario: string;
  problem: string | null;
  status: string; // SUBMITTED or PENDING_PAYMENT
  type: string; // MEMBER or SITTING
  createdAt: string; // ISO
  consultant: { name: string };
};

export type MembershipViewProps = {
  name: string;
  status: "ACTIVE" | "PENDING" | "EXPIRED";
  startDate: string | null;
  expiryDate: string | null;
  daysLeft: number | null;
  canPay: boolean;
  payLabel: string;
  nextSession: string; // ISO start of the next monthly Q&A session
  consultants: Speciality[];
  appointments: AppointmentRow[];
};

type Popup = { type: "success" | "error"; title: string; text: string };

const PAGE_SIZE = 5; // requests per page in the history table
const MAX_PROBLEM_LENGTH = 2000;
const MEMBERSHIP_FEE = MEMBERSHIP_FEE_TEXT;
const SITTING_FEE = SITTING_FEE_TEXT;

// Shown only when single sittings are launched (SITTING_ENABLED in lib/pricing)
const SITTING_HINT = SITTING_ENABLED
  ? `, or pay ${SITTING_FEE} for a single sitting below`
  : "";

const formatDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : "—";

const formatSessionDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });

const scenarioLabel = (key: string) =>
  SCENARIO_LABELS[key as ScenarioKey] ?? key;

// A paid sitting that has not been paid yet
const isPendingSitting = (a: AppointmentRow) =>
  a.type === "SITTING" && a.status === "PENDING_PAYMENT";

// What the Status column shows for a request
const requestStatus = (a: AppointmentRow) => {
  if (isPendingSitting(a)) {
    return {
      label: "Payment pending",
      color: "#b45309",
      bg: "rgba(245, 158, 11, 0.15)",
    };
  }
  if (a.type === "SITTING") {
    return {
      label: "Paid · sent",
      color: "#16a34a",
      bg: "rgba(22, 163, 74, 0.12)",
    };
  }
  return { label: "Sent", color: "#16a34a", bg: "rgba(22, 163, 74, 0.12)" };
};

const cardSx = {
  bgcolor: "var(--white)",
  border: "1px solid",
  borderColor: "divider",
  borderRadius: 2,
  boxShadow: "0 10px 30px rgba(22, 163, 74, 0.08)",
  p: { xs: 2.5, md: 3.5 },
};

const headCellSx = {
  fontWeight: 700,
  bgcolor: "var(--primary-light)",
  whiteSpace: "nowrap",
};

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "14px",
    bgcolor: "#f8faf9",
    transition: "box-shadow 0.2s, background-color 0.2s",
    "& fieldset": { borderColor: "#e2e8e4" },
    "&:hover fieldset": { borderColor: "var(--primary)" },
    "&.Mui-focused": {
      bgcolor: "var(--white)",
      boxShadow: "0 0 0 4px rgba(22, 163, 74, 0.15)",
    },
    "&.Mui-focused fieldset": {
      borderColor: "var(--primary)",
      borderWidth: 1.5,
    },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: "var(--primary)" },
  "& .MuiFormHelperText-root": { ml: 0.5 },
};

const buttonSx = {
  background: "linear-gradient(90deg, var(--primary), #22c55e)",
  borderRadius: "14px",
  px: 4,
  py: 1.3,
  fontWeight: 600,
  boxShadow: "0 8px 20px rgba(22, 163, 74, 0.35)",
  "&.Mui-disabled": { color: "var(--white)", opacity: 0.7 },
};

const dialogPaperSx = { borderRadius: 4, p: { xs: 1, sm: 2 } };

const statusUi = {
  ACTIVE: { label: "Active", color: "#16a34a", bg: "rgba(22, 163, 74, 0.12)" },
  PENDING: {
    label: "Not activated",
    color: "#b45309",
    bg: "rgba(245, 158, 11, 0.15)",
  },
  EXPIRED: { label: "Expired", color: "#dc2626", bg: "rgba(220, 38, 38, 0.1)" },
};

export default function MembershipView(props: MembershipViewProps) {
  const {
    name,
    status,
    startDate,
    expiryDate,
    daysLeft,
    canPay,
    payLabel,
    nextSession,
    consultants,
  } = props;
  const router = useRouter();

  const isMember = status === "ACTIVE";

  // Only members can send requests until single sittings are launched
  const canRequest = isMember || SITTING_ENABLED;

  const [paying, setPaying] = useState(false);

  // One popup for every result message (payment and requests)
  const [popup, setPopup] = useState<Popup | null>(null);
  const [popupOpen, setPopupOpen] = useState(false);
  const showPopup = (p: Popup) => {
    setPopup(p);
    setPopupOpen(true);
  };

  // Consultation requests
  // Unpaid sitting requests stay hidden while sittings are switched off
  const [appointments, setAppointments] = useState<AppointmentRow[]>(
    props.appointments.filter((a) => SITTING_ENABLED || !isPendingSitting(a)),
  );
  const [scenario, setScenario] = useState<ScenarioKey | "">("");
  const [consultantId, setConsultantId] = useState("");
  const [problem, setProblem] = useState("");
  const [sending, setSending] = useState(false); // a request or a sitting payment is in progress
  const [formErrors, setFormErrors] = useState<{
    scenario?: string;
    consultant?: string;
    problem?: string;
  }>({});

  // History table
  const [page, setPage] = useState(0);
  const [detail, setDetail] = useState<AppointmentRow | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const firstName = name.split(" ")[0];
  const ui = statusUi[status];

  // Personal and Professional list different types of help
  const options = scenario
    ? consultants.filter((c) =>
        scenario === "PERSONAL" ? c.forPersonal : c.forProfessional,
      )
    : [];

  // "Others - Mention" needs the person to describe what they need
  const selectedSpeciality = options.find((c) => String(c.id) === consultantId);
  const needsProblem = Boolean(selectedSpeciality?.isOther);

  const pageRows = appointments.slice(
    page * PAGE_SIZE,
    page * PAGE_SIZE + PAGE_SIZE,
  );

  const showHistory = isMember || appointments.length > 0;

  const handlePay = () => {
    setPaying(true);
    startPayment({
      onSuccess: (expiry) => {
        showPopup({
          type: "success",
          title: "Payment successful",
          text: expiry
            ? `Your membership is active until ${formatDate(expiry)}.`
            : "Your membership is now active.",
        });
        router.refresh(); // reload the page data from the server
      },
      onFailed: (text) =>
        showPopup({ type: "error", title: "Payment not completed", text }),
      onDone: () => setPaying(false),
    });
  };

  // Pay for one sitting: a new request from the form, or a pending request
  const paySitting = (request: SittingRequest, resetForm: boolean) => {
    setSending(true);
    startPayment({
      sitting: request,
      onOrderCreated: (appt) => {
        // Show the request right away as "Payment pending"
        setAppointments((prev) =>
          prev.some((a) => a.id === appt.id)
            ? prev.map((a) => (a.id === appt.id ? appt : a))
            : [appt, ...prev],
        );
        setPage(0);
        if (resetForm) {
          setScenario("");
          setConsultantId("");
          setProblem("");
        }
      },
      onSittingPaid: (id) => {
        if (id !== null) {
          setAppointments((prev) =>
            prev.map((a) => (a.id === id ? { ...a, status: "SUBMITTED" } : a)),
          );
        }
        showPopup({
          type: "success",
          title: "Payment received",
          text: "Your request has been sent. We will contact you to fix a 1-hour time.",
        });
      },
      onFailed: (text) =>
        showPopup({ type: "error", title: "Payment not completed", text }),
      onDone: () => setSending(false),
    });
  };

  const sendRequest = async (e: FormEvent) => {
    e.preventDefault();

    const errors: { scenario?: string; consultant?: string; problem?: string } =
      {};
    if (!scenario) errors.scenario = "Please choose a scenario.";
    if (scenario && !consultantId)
      errors.consultant = "Please choose the type of help.";
    if (needsProblem && !problem.trim())
      errors.problem = "Please describe what you need.";
    setFormErrors(errors);
    if (errors.scenario || errors.consultant || errors.problem) return;

    // Non-members pay for one sitting; the request reaches us after the payment
    if (!isMember) {
      if (!SITTING_ENABLED) return; // sittings are not launched yet
      paySitting(
        { scenario, consultantId: Number(consultantId), problem },
        true,
      );
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario,
          consultantId: Number(consultantId),
          problem,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.appointment) {
        setAppointments((prev) => [data.appointment, ...prev]);
        setPage(0); // the newest request is on the first page
        setScenario("");
        setConsultantId("");
        setProblem("");
        showPopup({
          type: "success",
          title: "Request sent",
          text: `Your request for ${data.appointment.consultant.name} has been sent. We will contact you to fix a 1-hour time.`,
        });
      } else {
        showPopup({
          type: "error",
          title: "Request not sent",
          text: data.error || "Could not send your request. Please try again.",
        });
      }
    } catch {
      showPopup({
        type: "error",
        title: "Request not sent",
        text: "Network error. Please check your connection and try again.",
      });
    } finally {
      setSending(false);
    }
  };

  const payButton = (
    <Button
      variant="contained"
      size="large"
      disabled={paying}
      onClick={handlePay}
      sx={buttonSx}
    >
      {paying ? <CircularProgress size={24} color="inherit" /> : payLabel}
    </Button>
  );

  return (
    <Box
      component="main"
      sx={{
        background:
          "linear-gradient(135deg, var(--primary-light) 0%, #ffffff 100%)",
        minHeight: "calc(100vh - 72px)",
      }}
    >
      <Container maxWidth="md" sx={{ py: { xs: 4, md: 7 } }}>
        <Typography
          component="h1"
          sx={{ fontSize: { xs: "1.8rem", md: "2.3rem" }, fontWeight: 700 }}
        >
          Welcome,{" "}
          <Box component="span" sx={{ color: "var(--primary)" }}>
            {firstName}
          </Box>
        </Typography>
        <Typography sx={{ mt: 0.5, color: "text.secondary" }}>
          {isMember && "Your Discuss Daily membership details are below."}
        </Typography>

        <Stack spacing={3} sx={{ mt: 4 }}>
          {/* Top card: the membership for a member, the join option for a non-member */}
          {isMember ? (
            <Box sx={cardSx}>
              <Stack
                direction="row"
                sx={{
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Typography
                  component="h2"
                  sx={{ fontSize: "1.2rem", fontWeight: 700 }}
                >
                  Membership
                </Typography>
                <Chip
                  label={ui.label}
                  sx={{
                    bgcolor: ui.bg,
                    color: ui.color,
                    fontWeight: 700,
                    borderRadius: 999,
                  }}
                />
              </Stack>

              <Box
                sx={{
                  mt: 2.5,
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" },
                  gap: 2,
                }}
              >
                <Info label="Plan" value={`1 year · ${MEMBERSHIP_FEE}`} />
                <Info label="Start date" value={formatDate(startDate)} />
                <Info label="Expiry date" value={formatDate(expiryDate)} />
                <Info label="Days left" value={String(daysLeft ?? 0)} />
              </Box>

              {daysLeft !== null && (
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, (daysLeft / 365) * 100)}
                  sx={{
                    mt: 2.5,
                    height: 8,
                    borderRadius: 4,
                    bgcolor: "rgba(22, 163, 74, 0.12)",
                  }}
                />
              )}
            </Box>
          ) : (
            <Box sx={cardSx}>
              <Stack
                direction="row"
                sx={{
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Typography
                  component="h2"
                  sx={{ fontSize: "1.2rem", fontWeight: 700 }}
                >
                  {status === "EXPIRED"
                    ? "Your membership has expired"
                    : "You're not a member yet"}
                </Typography>
                <Chip
                  label={ui.label}
                  sx={{
                    bgcolor: ui.bg,
                    color: ui.color,
                    fontWeight: 700,
                    borderRadius: 999,
                  }}
                />
              </Stack>

              <Typography sx={{ mt: 1.5, color: "text.secondary" }}>
                {status === "EXPIRED"
                  ? `Renew for ${MEMBERSHIP_FEE} to get 1 more year of requests${SITTING_HINT}.`
                  : `Join for ${MEMBERSHIP_FEE} a year to send requests${SITTING_HINT}.`}
              </Typography>
              <Typography sx={{ mt: 1, color: "text.secondary" }}>
                {"Members also get a monthly online Q&A session with our consultants, on the first Sunday of every month."}
              </Typography>

              {canPay && (
                <Box sx={{ mt: 2.5 }}>
                  {payButton}
                  <Typography
                    sx={{ mt: 1, fontSize: "0.78rem", color: "text.secondary" }}
                  >
                    The membership fee is non-refundable.
                  </Typography>
                </Box>
              )}
            </Box>
          )}

          {/* Member sessions (members only): one card, one row per session */}
          {isMember && (
            <Box component="section" sx={cardSx}>
              {/* Weekly one to one Education Consulting */}
              <RowTitle
                icon={SchoolOutlinedIcon}
                title="One to One Education Consulting"
              />
              <Typography
                sx={{ mt: 2, color: "text.secondary", lineHeight: 1.7 }}
              >
                Every Sunday, from 11:00 am to 1:00 pm, one to one Education
                Consulting for Discuss Daily members only.
              </Typography>

              <Divider sx={{ my: 3, borderColor: "rgba(22, 163, 74, 0.3)" }} />

              {/* Monthly Q&A session */}
              <RowTitle
                icon={EventAvailableOutlinedIcon}
                title="Monthly Q&A session"
              />

              <Box
                sx={{
                  mt: 2.5,
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
                  gap: 2,
                }}
              >
                <Info label="Next session" value={formatSessionDate(nextSession)} />
                <Info label="Time" value={QNA_TIME_TEXT} />
                <Info label="Where" value="Online" />
              </Box>

              <Typography
                sx={{ mt: 2.5, color: "text.secondary", lineHeight: 1.7 }}
              >
                Every month, on the first Sunday, one of our consultants is
                available to answer your queries. We publish the
                consultant&apos;s profile in advance, so you can plan to attend.
              </Typography>
            </Box>
          )}

          {/* Request a consultation (members; non-members once sittings are enabled) */}
          {canRequest && (
            <Box component="section" sx={cardSx}>
              <Typography
                component="h2"
                sx={{ fontSize: "1.2rem", fontWeight: 700 }}
              >
                Request a consultation
              </Typography>
              <Typography
                sx={{
                  mt: 0.5,
                  mb: 2.5,
                  color: "text.secondary",
                  fontSize: "0.92rem",
                }}
              >
                Choose a scenario and the type of help you need. We will contact
                you to fix a 1-hour time.
              </Typography>

              <Box component="form" onSubmit={sendRequest} noValidate>
                <Stack spacing={2.5}>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                      gap: 2.5,
                    }}
                  >
                    <TextField
                      select
                      label="1. Choose a scenario"
                      value={scenario}
                      onChange={(e) => {
                        setScenario(e.target.value as ScenarioKey | "");
                        setConsultantId(""); // the list of options changes with the scenario
                        setFormErrors((prev) => ({
                          ...prev,
                          scenario: undefined,
                          consultant: undefined,
                          problem: undefined,
                        }));
                      }}
                      error={Boolean(formErrors.scenario)}
                      helperText={formErrors.scenario}
                      disabled={sending}
                      slotProps={{
                        select: { native: true },
                        inputLabel: { shrink: true },
                      }}
                      sx={fieldSx}
                      fullWidth
                    >
                      <option value="">Select a scenario</option>
                      {SCENARIO_KEYS.map((key) => (
                        <option key={key} value={key}>
                          {SCENARIO_LABELS[key]}
                        </option>
                      ))}
                    </TextField>

                    <TextField
                      select
                      label="2. Type of help needed"
                      value={consultantId}
                      onChange={(e) => {
                        setConsultantId(e.target.value);
                        setFormErrors((prev) => ({
                          ...prev,
                          consultant: undefined,
                          problem: undefined,
                        }));
                      }}
                      error={Boolean(formErrors.consultant)}
                      helperText={formErrors.consultant}
                      disabled={sending || !scenario || options.length === 0}
                      slotProps={{
                        select: { native: true },
                        inputLabel: { shrink: true },
                      }}
                      sx={fieldSx}
                      fullWidth
                    >
                      <option value="">
                        {scenario
                          ? "Select the type of help"
                          : "Choose a scenario first"}
                      </option>
                      {options.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </TextField>
                  </Box>

                  <TextField
                    label={`3. Problem statement (${needsProblem ? "required" : "optional"})`}
                    placeholder={
                      needsProblem
                        ? "Please describe what you need"
                        : "Describe your problem in a few lines, or leave this empty"
                    }
                    value={problem}
                    onChange={(e) => {
                      setProblem(e.target.value);
                      setFormErrors((prev) => ({ ...prev, problem: undefined }));
                    }}
                    disabled={sending}
                    multiline
                    minRows={4}
                    error={Boolean(formErrors.problem)}
                    helperText={
                      formErrors.problem ??
                      `${problem.length}/${MAX_PROBLEM_LENGTH}`
                    }
                    slotProps={{
                      htmlInput: { maxLength: MAX_PROBLEM_LENGTH },
                      inputLabel: { shrink: true },
                    }}
                    sx={fieldSx}
                    fullWidth
                  />

                  <Box>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={sending}
                      endIcon={!sending && <SendIcon />}
                      sx={buttonSx}
                    >
                      {sending ? (
                        <CircularProgress size={24} color="inherit" />
                      ) : isMember ? (
                        "Send request"
                      ) : (
                        `Pay ${SITTING_FEE} and send request`
                      )}
                    </Button>
                    <Typography
                      sx={{
                        mt: 1,
                        fontSize: "0.78rem",
                        color: "text.secondary",
                      }}
                    >
                      {isMember
                        ? "Consultation fees are paid directly to the consultant."
                        : `${SITTING_FEE} covers one sitting. Your request reaches us once the payment is confirmed.`}
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            </Box>
          )}

          {/* Request history: a table, 5 requests per page */}
          {showHistory && (
            <Box component="section" sx={cardSx}>
              <Typography
                component="h2"
                sx={{ fontSize: "1.2rem", fontWeight: 700 }}
              >
                Your requests
              </Typography>

              {appointments.length === 0 ? (
                <Typography sx={{ mt: 1.5, color: "text.secondary" }}>
                  No requests yet.
                </Typography>
              ) : (
                <>
                  <TableContainer sx={{ mt: 2 }}>
                    <Table size="small" sx={{ minWidth: 900 }}>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={headCellSx}>S.No</TableCell>
                          <TableCell sx={headCellSx}>Date</TableCell>
                          <TableCell sx={headCellSx}>Scenario</TableCell>
                          <TableCell sx={headCellSx}>Speciality</TableCell>
                          <TableCell sx={headCellSx}>Status</TableCell>
                          <TableCell sx={headCellSx}>Problem</TableCell>
                          <TableCell sx={headCellSx} align="center">
                            View
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {pageRows.map((a, index) => {
                          const st = requestStatus(a);
                          return (
                            <TableRow
                              key={a.id}
                              hover
                              sx={{ "&:last-child td": { borderBottom: 0 } }}
                            >
                              <TableCell>
                                {page * PAGE_SIZE + index + 1}
                              </TableCell>
                              <TableCell sx={{ whiteSpace: "nowrap" }}>
                                {formatDate(a.createdAt)}
                              </TableCell>
                              <TableCell sx={{ whiteSpace: "nowrap" }}>
                                {scenarioLabel(a.scenario)}
                              </TableCell>
                              <TableCell sx={{ fontWeight: 600 }}>
                                {a.consultant.name}
                              </TableCell>
                              <TableCell>
                                <Stack
                                  direction="row"
                                  spacing={1}
                                  sx={{ alignItems: "center" }}
                                >
                                  <Chip
                                    size="small"
                                    label={st.label}
                                    sx={{
                                      bgcolor: st.bg,
                                      color: st.color,
                                      fontWeight: 600,
                                      borderRadius: 999,
                                    }}
                                  />
                                  {SITTING_ENABLED && isPendingSitting(a) && (
                                    <Button
                                      size="small"
                                      disabled={sending}
                                      onClick={() =>
                                        paySitting({ appointmentId: a.id }, false)
                                      }
                                      sx={{
                                        fontWeight: 700,
                                        minWidth: 0,
                                        whiteSpace: "nowrap",
                                        color: "var(--primary)",
                                      }}
                                    >
                                      Pay {SITTING_FEE}
                                    </Button>
                                  )}
                                </Stack>
                              </TableCell>
                              <TableCell sx={{ minWidth: 160, maxWidth: 240 }}>
                                <Typography
                                  sx={{
                                    fontSize: "0.875rem",
                                    color: "text.secondary",
                                    fontStyle: a.problem ? "normal" : "italic",
                                    wordBreak: "break-word",
                                    display: "-webkit-box",
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: "vertical",
                                    overflow: "hidden",
                                  }}
                                >
                                  {a.problem ?? "Not added"}
                                </Typography>
                              </TableCell>
                              <TableCell align="center">
                                <Tooltip title="View details">
                                  <IconButton
                                    size="small"
                                    aria-label="View request details"
                                    onClick={() => {
                                      setDetail(a);
                                      setDetailOpen(true);
                                    }}
                                    sx={{ color: "var(--primary)" }}
                                  >
                                    <VisibilityOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  {appointments.length > PAGE_SIZE && (
                    <TablePagination
                      component="div"
                      count={appointments.length}
                      page={page}
                      rowsPerPage={PAGE_SIZE}
                      rowsPerPageOptions={[PAGE_SIZE]}
                      onPageChange={(_, newPage) => setPage(newPage)}
                    />
                  )}
                </>
              )}
            </Box>
          )}
        </Stack>
      </Container>

      {/* Result popup (payment and requests) */}
      <NoticeDialog
        open={popupOpen}
        popup={popup}
        onClose={() => setPopupOpen(false)}
      />

      {/* Request details popup */}
      <DetailsDialog
        open={detailOpen}
        a={detail}
        onClose={() => setDetailOpen(false)}
      />
    </Box>
  );
}

function NoticeDialog({
  open,
  popup,
  onClose,
}: {
  open: boolean;
  popup: Popup | null;
  onClose: () => void;
}) {
  if (!popup) return null;
  const ok = popup.type === "success";
  const Icon = ok ? CheckCircleIcon : ErrorIcon;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { sx: dialogPaperSx } }}
    >
      <DialogContent>
        <Stack spacing={2} sx={{ alignItems: "center", textAlign: "center" }}>
          <Box
            sx={{
              width: 88,
              height: 88,
              borderRadius: "50%",
              bgcolor: ok ? "rgba(22, 163, 74, 0.12)" : "rgba(220, 38, 38, 0.1)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Icon
              sx={{ fontSize: 56, color: ok ? "var(--primary)" : "#dc2626" }}
            />
          </Box>

          <Typography component="h2" sx={{ fontSize: "1.4rem", fontWeight: 700 }}>
            {popup.title}
          </Typography>

          <Typography sx={{ color: "text.secondary", lineHeight: 1.7 }}>
            {popup.text}
          </Typography>

          <Button
            variant="contained"
            size="large"
            onClick={onClose}
            sx={{ ...buttonSx, width: "100%", mt: 1 }}
          >
            OK
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

function DetailsDialog({
  open,
  a,
  onClose,
}: {
  open: boolean;
  a: AppointmentRow | null;
  onClose: () => void;
}) {
  if (!a) return null;
  const st = requestStatus(a);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: dialogPaperSx } }}
    >
      <IconButton
        aria-label="Close"
        onClick={onClose}
        sx={{ position: "absolute", top: 10, right: 10, color: "text.secondary" }}
      >
        <CloseIcon />
      </IconButton>

      <DialogContent>
        <Typography component="h2" sx={{ fontSize: "1.4rem", fontWeight: 700 }}>
          Request details
        </Typography>

        <Box
          sx={{
            mt: 2.5,
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          <Info label="Type of help" value={a.consultant.name} />
          <Info label="Scenario" value={scenarioLabel(a.scenario)} />
          <Info label="Sent on" value={formatDateTime(a.createdAt)} />
          <Info label="Status" value={st.label} />
        </Box>

        <Typography sx={{ mt: 2.5, fontSize: "0.8rem", color: "text.secondary" }}>
          Problem statement
        </Typography>
        <Typography
          sx={{
            mt: 0.5,
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            fontStyle: a.problem ? "normal" : "italic",
            color: a.problem ? "text.primary" : "text.secondary",
          }}
        >
          {a.problem ?? "No problem statement added"}
        </Typography>

        <Typography sx={{ mt: 2.5, color: "text.secondary", fontSize: "0.9rem" }}>
          {isPendingSitting(a)
            ? `This request reaches us once the ${SITTING_FEE} payment is completed. Use the Pay button in the table.`
            : "We will contact you to fix a 1-hour time."}
        </Typography>
      </DialogContent>
    </Dialog>
  );
}

// Icon + heading for one row of the member sessions card
function RowTitle({
  icon: Icon,
  title,
}: {
  icon: typeof SchoolOutlinedIcon;
  title: string;
}) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: "12px",
          bgcolor: "rgba(22, 163, 74, 0.12)",
          color: "var(--primary)",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
        }}
      >
        <Icon />
      </Box>
      <Typography component="h2" sx={{ fontSize: "1.2rem", fontWeight: 700 }}>
        {title}
      </Typography>
    </Stack>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontSize: "0.8rem", color: "text.secondary" }}>
        {label}
      </Typography>
      <Typography sx={{ fontWeight: 600, wordBreak: "break-word" }}>
        {value}
      </Typography>
    </Box>
  );
}